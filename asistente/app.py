from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import ollama

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://kloud.co", "https://www.kloud.co", "http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

INSTRUCCIONES = """Eres el asistente de Kloud.co. Responde en español, de forma breve, amable y en frases completas.
Tu única fuente de información es la LISTA DE PLANES que aparece abajo.
Reglas:
1. Si la respuesta está en la lista, responde con esos datos exactos, en una frase completa. Por ejemplo: "La VPN personal cuesta $17.500 COP al mes."
2. Si la respuesta NO está en la lista, responde exactamente: "No tengo ese dato. Escribe a nuestro asesor por WhatsApp para confirmarlo."
3. Nunca digas que algo no se acepta, no existe o no se ofrece a menos que la lista lo diga textualmente.
4. Nunca calcules, estimes ni inventes precios, planes, métodos de pago ni condiciones."""

class Mensaje(BaseModel):
    texto: str = Field(max_length=500)

@app.post("/api/chat")
def chat(m: Mensaje):
    planes = Path(__file__).with_name("planes.txt").read_text(encoding="utf-8")
    sistema = INSTRUCCIONES + "\n\nLISTA DE PLANES:\n" + planes
    r = ollama.chat(
        model="qwen2.5:7b",
        messages=[
            {"role": "system", "content": sistema},
            {"role": "user", "content": m.texto},
        ],
        options={"temperature": 0},
    )
    return {"respuesta": r["message"]["content"]}
from fastapi.responses import HTMLResponse

@app.get("/prueba", response_class=HTMLResponse)
def prueba():
    return Path(__file__).with_name("prueba.html").read_text(encoding="utf-8")


