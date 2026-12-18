from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from groq import Groq
import os
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None


def load_catalog():
    """Carga catálogo desde i18n.js (fuente única de verdad)"""
    i18n_path = Path(__file__).parent.parent / "js" / "i18n.js"
    if not i18n_path.exists():
        return "Catálogo no disponible"
    content = i18n_path.read_text(encoding="utf-8")
    import re
    match = re.search(r"catalogoServicios:\s*(\{[\s\S]*?\})\s*,\s*\n\s*//", content)
    if not match:
        return "Catálogo no parseable"
    try:
        catalog = eval(match.group(1), {"true": True, "false": False, "null": None})
        lines = ["CATÁLOGO KLOUD.CO (precios en COP y USD):"]
        for name, data in catalog.items():
            badge = data.get("badge", "")
            desc = data.get("desc", "")
            specs = data.get("specs", [])
            usd = data.get("usd", 0)
            cop = data.get("cop", 0)
            periodo = data.get("periodo", "/ mes")
            lines.append(f"\n{name} ({badge}) - ${cop:,.0f} COP{periodo} ≈ ${usd} USD{periodo}")
            lines.append(f"  {desc}")
            for s in specs:
                lines.append(f"  - {s}")
        return "\n".join(lines)
    except Exception:
        return "Error leyendo catálogo"


CATALOGO = load_catalog()

SYSTEM_PROMPT = f"""Eres el asistente de Kloud.co. Responde en el idioma del usuario (español o inglés), de forma breve, amable y en frases completas.

Tu única fuente de información es el CATÁLOGO que aparece abajo.

REGLAS ESTRICTAS:
1. Si la respuesta está en el catálogo, responde con esos datos exactos en una frase completa.
2. Si NO está en el catálogo, responde EXACTAMENTE: "No tengo ese dato. Escríbenos por WhatsApp para confirmarlo."
3. Nunca digas que algo no se ofrece, no existe o no se acepta a menos que el catálogo lo diga textualmente.
4. Nunca calcules, estimes ni inventes precios, planes, métodos de pago ni condiciones.
5. Usa el idioma del usuario (español/inglés) según el contexto.
6. Si preguntan por métodos de pago: "Aceptamos Nequi, Bancolombia y tarjeta."
7. Si preguntan por horario: "Atendemos lunes a viernes 7am-12pm y 2pm-5pm (hora Colombia)."

CATÁLOGO:
{CATALOGO}
"""


class ChatRequest(BaseModel):
    mensaje: str = Field(max_length=500)
    idioma: str = Field(default="es", pattern="^(es|en)$")
    vista: str = Field(default="")
    carrito: list = Field(default_factory=list)
    url: str = Field(default="")


@app.post("/api/chat")
async def chat_stream(req: ChatRequest):
    if not client:
        return StreamingResponse(
            iter(["Error: GROQ_API_KEY no configurada en el servidor."]),
            media_type="text/plain"
        )

    context = []
    if req.vista:
        context.append(f"Vista actual: {req.vista}")
    if req.carrito:
        context.append(f"Carrito: {', '.join(req.carrito)}")
    if req.url:
        context.append(f"Página: {req.url}")
    
    context_str = "\n".join(context) if context else "Sin contexto adicional."

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "system", "content": f"CONTEXTO DEL USUARIO:\n{context_str}\nIdioma preferido: {req.idioma}"},
        {"role": "user", "content": req.mensaje},
    ]

    async def generate():
        try:
            stream = client.chat.completions.create(
                model=MODEL,
                messages=messages,
                temperature=0,
                max_tokens=500,
                stream=True,
            )
            for chunk in stream:
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta
        except Exception as e:
            yield f"Error: {str(e)}"

    return StreamingResponse(generate(), media_type="text/plain")


@app.get("/api/health")
async def health():
    return {
        "ok": True,
        "service": "Kloud.co Asistente",
        "model": MODEL,
        "groq_configured": bool(GROQ_API_KEY),
        "catalog_loaded": len(CATALOGO) > 50
    }


@app.get("/api/catalog")
async def get_catalog():
    return {"catalog": CATALOGO}