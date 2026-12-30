const I18N_STORAGE_KEY = 'kloud_idioma_v1';
const IDIOMAS = ['es', 'en'];
const IDIOMA_DEFECTO = 'es';

const dict = {
  es: {
    // ---------- Common / Navbar ----------
    common: {
      marca: 'Kloud.co',
      desc: 'Servicios digitales · Colombia',
      copyright: '© 2026 Kloud.co',
      inicio: 'Inicio',
      servicios: 'Servicios',
      nosotros: 'Nosotros',
      contacto: 'Contacto',
      carrito: 'Paquete',
      whatsapp: 'Ir a WhatsApp',
      instagram: 'Ir a Instagram',
      menu: 'Abrir menú',
      cerrarMenu: 'Cerrar menú',
      detalles: 'Detalles',
      seguirComprando: 'Seguir comprando'
    },

    // ---------- Navbar (referencias para data-i18n="nav.*") ----------
    nav: {
      inicio: 'Inicio',
      servicios: 'Servicios',
      nosotros: 'Nosotros',
      contacto: 'Contacto',
      whatsapp: 'Ir a WhatsApp',
      instagram: 'Ir a Instagram',
      menu: 'Abrir menú',
      carrito: 'Paquete'
    },

    // ---------- Language switcher ----------
    idioma: {
      etiqueta: 'Idioma:',
      es: 'Español',
      en: 'English',
      actual: 'Idioma actual:',
      switcherAria: 'Selector de idioma'
    },

    // ---------- Hero ----------
    hero: {
      titulo: 'Tu nube, tus reglas.',
      subtitulo: 'Hosting, VPN, dominios y cloud · Colombia',
      btnVerServicios: 'Ver servicios',
      btnCotizacion: 'Solicitar cotización'
    },

    // ---------- Servicios destacados ----------
    destacados: {
      titulo: 'Servicios destacados.',
      subtitulo: 'Soluciones listas para activar hoy en pesos colombianos o dólares.',
      promo: 'Disponible ahora · garantía Kloud',
      verDetalles: 'Ver detalles'
    },

    // ---------- Pagos / Confianza ----------
    pagos: {
      titulo: 'Medios de pago en Colombia',
      subtitulo: 'Paga en pesos colombianos (COP) o dólares (USD) sin vueltas.',
      nequi: 'Nequi',
      bancolombia: 'Bancolombia',
      tarjeta: 'Tarjeta',
      internacionales: 'Métodos de pago internacionales',
      internacionalesDesc: 'También aceptamos pagos internacionales procesados en USD.',
      paypal: 'PayPal',
      tarjetaInternacional: 'Visa / Mastercard (tarjeta internacional)',
      transferenciaUsd: 'Transferencia USD (Wise o Payoneer)'
    },

    // ---------- FAQ ----------
    faq: {
      titulo: 'Preguntas frecuentes',
      q1: '¿Cuánto tarda la activación de un servicio?',
      a1: 'La activación se realiza en menos de 2 horas una vez confirmado el pago, con acompañamiento por WhatsApp o correo.',
      q2: '¿Puedo combinar varios servicios en un solo paquete?',
      a2: 'Sí. En la pestaña Servicios puedes agregar dominio, hosting, VPN o SSL a tu paquete y enviarnos el pedido completo en un clic.',
      q3: '¿Ayudan con la configuración inicial?',
      a3: 'Sí, te acompañamos paso a paso para dejar funcionando tu dominio, certificado SSL, correo o VPN.',
      q4: '¿Los precios en COP son fijos?',
      a4: 'Mantenemos valores de referencia actualizados en pesos colombianos (~$3.500 COP por USD) para que sepas exactamente cuánto pagar.'
    },

    // ---------- Cierre ----------
    cierre: {
      titulo: 'Activación el mismo día.',
      subtitulo: 'Cuéntanos qué proyecto tienes y armamos el plan que mejor te sirva.',
      btnCotizacion: 'Solicitar cotización',
      btnWhatsApp: 'Escribir por WhatsApp',
      btnInstagram: 'Ir a Instagram',
      btnCorreo: 'Enviar correo',
      email: 'juanjose.correa.villany@gmail.com',
      instagram: '@kloudcol'
    },

    // ---------- Catálogo ----------
    catalogo: {
      titulo: 'Catálogo de servicios',
      subtitulo: 'Filtra por categoría, revisa detalles o arma tu propio paquete',
      filtroTodos: 'Todos',
      filtroHosting: 'Hosting',
      filtroVpn: 'VPN',
      filtroCloud: 'Cloud',
      filtroDominios: 'Dominios',
      filtroSeguridad: 'Seguridad',
      moneda: 'Moneda:',
      monedaCop: 'COP',
      monedaUsd: 'USD',
      orden: 'Orden: Por defecto',
      ordenAsc: 'Menor a mayor precio',
      ordenDesc: 'Mayor a menor precio',
      btnAgregarTodos: 'Agregar todos',
      badgeHosting: 'Hosting',
      badgeVpn: 'VPN',
      badgeCloud: 'Cloud',
      badgeDominios: 'Dominios',
      badgeSeguridad: 'Seguridad',
      btnDetalles: 'Detalles',
      btnAgregarPaquete: 'Agregar al paquete',
      btnSolicitar: 'Solicitar',
      btnWhatsapp: 'WhatsApp',
      btnPedirServicio: 'Pedir este servicio',
      btnComprarAhora: 'Comprar ahora',
      btnPruebaCompra: 'Ver prueba de compra',
      btnProbarDemo: 'Probar demo',
      etiquetaModoPrueba: 'Modo prueba'
    },

    // ---------- Nosotros ----------
    nosotros: {
      titulo: 'Sobre Kloud.co',
      p1: 'Kloud.co nace para facilitar el acceso a infraestructura digital —hosting, dominios, VPN, almacenamiento en la nube y seguridad— con precios claros en pesos colombianos y atención directa.',
      p2: 'Sin procesos enredados ni letras pequeñas: eliges el servicio que necesitas, pagas por tu medio preferido y te ayudamos a dejarlo funcionando.',
      valorActivacion: 'Activación ágil',
      valorActivacionDesc: 'Puesta en marcha el mismo día una vez confirmado tu pago.',
      valorPrecios: 'Precios claros',
      valorPreciosDesc: 'Valores visibles en COP y USD sin cobros ocultos.',
      valorTrato: 'Trato directo',
      valorTratoDesc: 'Atención en español por WhatsApp y correo cuando necesites ayuda.'
    },

    // ---------- Contacto directo ----------
    contacto: {
      titulo: 'Contacto directo',
      subtitulo: 'Escríbenos por el canal que prefieras',
      whatsapp: 'WhatsApp',
      whatsappDesc: 'Respuesta rápida para resolver dudas sobre planes, dominios o activaciones.',
      btnAbrirWA: 'Abrir WhatsApp',
      instagram: 'Instagram',
      instagramDesc: 'Escríbenos directamente a <strong id="correoTexto">@kloudcol</strong>.',
      btnIrIG: 'Ir a Instagram',
      notaCotizacion: '¿Necesitas una cotización formal por servicio?',
      btnAbrirCotizacion: 'Abrir formulario de cotización'
    },

    // ---------- Footer ----------
    footer: {
      servicios: 'Servicios',
      nosotros: 'Nosotros',
      contacto: 'Contacto',
      terminos: 'Términos y privacidad',
      admin: 'Panel de administración (interno)',
      subtitulo: 'Servicios digitales · Colombia',
      copyright: '© 2026 Kloud.co'
    },

    // ---------- Modal detalles ----------
    modal: {
      titulo: 'Nombre del Servicio',
      queIncluye: '¿Qué incluye este plan?',
      btnAgregarPaquete: 'Agregar al paquete',
      btnSolicitarCotizacion: 'Solicitar cotización',
      cerrar: 'Cerrar'
    },

    // ---------- Carrito / Paquete ----------
    carrito: {
      titulo: 'Tu Paquete',
      subtitulo: 'Arma tu combo y envíanos el pedido',
      btnVaciar: 'Vaciar paquete',
      btnPagarAhora: 'Pagar ahora (Nequi / Bancolombia)',
      vacioTitulo: 'Tu paquete está vacío.',
      vacioDesc: 'Agrega servicios del catálogo para cotizar o pedir todo junto.',
      totalCop: 'Total estimado (COP)',
      totalUsd: 'Equivalente (USD)',
      resumenMensuales: 'Mensuales: {total}/mes',
      resumenAnuales: 'Anuales: {total}/año',
      btnAgregado: 'Agregado',
      itemPrecio: '{cop} {periodo} · ≈ ${usd} USD',
      cerrar: 'Cerrar',
      verCatalogo: 'Ver catálogo',
      omitidos: 'Se omitieron {n} servicios no válidos.',
      btnCotizar: 'Solicitar cotización'
    },

    // ---------- WhatsApp flotante ----------
    wa: {
      tooltip: 'Escríbenos',
      title: 'Contáctanos por WhatsApp'
    },

    // ---------- Modal pago ----------
    pago: {
      titulo: 'Pagar tu paquete',
      total: 'Total a pagar:',
      metodoNequi: 'Nequi',
      metodoBancolombia: 'Bancolombia',
      transfiera: 'Transfiere a {metodo} ({titular}):',
      btnCopiar: 'Copiar',
      btnEnviarComprobante: 'Enviar comprobante por WhatsApp',
      btnSimular: 'Simular pago exitoso (Ver servicio activo)'
    },

    // ---------- Simulación post-compra ----------
    simulacion: {
      pagoConfirmado: '¡Pago confirmado!',
      orden: 'Orden',
      estado: 'Estado: Activo',
      entrega: 'Simulación de entrega automática de tus servicios:',
      vpn: {
        conectado: 'Licencia generada',
        servidor: 'Servidor:',
        protocolo: 'Protocolo:',
        licencia: 'Licencia:',
        ip: 'IP virtual:',
        dns: 'DNS:',
        descargarConfig: 'Descargar config (.conf)',
        mostrarQR: 'Mostrar QR WireGuard',
        probarConexion: 'Probar conexión',
        qrConfig: 'Escanea con WireGuard App',
        probando: 'Probando conexión...',
        conexionOk: 'Prueba simulada (demo)',
        sinFugas: 'Sin fugas DNS/WebRTC'
      },
      cloud: {
        activo: 'Activo',
        espacio: 'Espacio disponible:',
        usuario: 'Usuario:',
        endpoint: 'Endpoint S3:',
        region: 'Región:',
        abrirDrive: 'Abrir Kloud Drive',
        cargando: 'Cargando Drive...',
        driveAbierto: 'Drive abierto',
        verCredenciales: 'Ver credenciales S3',
        credencialesS3: 'Credenciales S3 (copiar y usar en AWS CLI / rclone)',
        copiar: 'Copiar',
        subirArchivo: 'Subir archivo demo',
        subiendo: 'Subiendo...',
        subidaOk: 'Archivo subido correctamente'
      },
      dominios: {
        registrado: 'Registrado',
        dominio: 'Dominio:',
        dns: 'DNS:',
        vence: 'Vence:',
        porAnio: '(por año)',
        privacidad: 'Privacidad WHOIS: Activada',
        abrirPanel: 'Abrir panel del dominio',
        cargando: 'Cargando panel...',
        panelAbierto: 'Panel de dominio abierto',
        dnsRecords: 'Registros DNS actuales:',
        gestionarDns: 'Gestionar DNS',
        renovar: 'Renovar dominio',
        renovando: 'Renovando...',
        renovadoOk: 'Dominio renovado exitosamente',
        autoRenovacion: 'Auto-renovación activada',
        nameservers: 'Nameservers:',
        activo: 'Activo',
        privacidadLabel: 'Privacidad WHOIS',
        privado: 'Privado (protegido por Kloud.co)',
        whoisPrivado: 'WHOIS Privacy: ON',
        transferir: 'Transferir dominio',
        moverRegistrador: 'Mover a otro registrador',
        transferInfo: 'Desbloquea el dominio y usa el código de autorización (EPP) en el nuevo registrador. La transferencia añade 1 año al vencimiento.',
        codigoAuth: 'Código de autorización (EPP)'
      },
      seguridad: {
        protegido: 'Protegido',
        licencia: 'Licencia:',
        sitio: 'Sitio: {sitio} · HTTPS activo',
        dispositivos: 'Dispositivos: {n} de 3 en uso',
        abrirPanel: 'Abrir panel de seguridad',
        cargando: 'Cargando panel...',
        panelAbierto: 'Panel de seguridad abierto',
        verificarSsl: 'Verificar SSL',
        descargarCert: 'Descargar certificado',
        escanearAhora: 'Escanear ahora',
        gestionarDispositivos: 'Gestionar dispositivos',
        verificando: 'Verificando certificado...',
        sslValido: 'Certificado SSL válido',
        hstsActivo: 'HSTS activado',
        cadenaCompleta: 'Cadena de certificación completa',
        ocspOk: 'OCSP Stapling OK',
        escaneando: 'Escaneando sistema...',
        escaneoCompleto: 'Escaneo simulado completado sin amenazas (demo)',
        proteccionTiempoReal: 'Protección en tiempo real: simulada (demo)',
        checkLicencia: 'Licencia de gestión simulada (demo): 3 dispositivos, 1 año',
        checkEscudo: 'Escaneo y protección simulados (demo): motor antivirus, escudo activo y anti-phishing en desarrollo',
        checkPhishing: 'Anti-phishing propio en desarrollo; se recomienda mantener protección local activa mientras se lanza',
        dispositivosGestionados: 'Dispositivos bajo licencia:',
        gestionDispositivos: {
          titulo: 'Administración de dispositivos',
          volver: 'Volver al resumen',
          cerrar: 'Cerrar',
          dispositivosUso: 'Dispositivos: {n} de 3 en uso',
          agregarDispositivo: '+ Agregar dispositivo',
          cupoCompleto: 'Cupo completo: desvincula un dispositivo antes de agregar otro.',
          escanearTodos: 'Escanear todos los dispositivos',
          restablecerDemo: 'Restablecer demo',
          historial: 'Actividad reciente',
          sinHistorial: 'Sin actividad registrada.',
          detalle: {
            titulo: 'Detalles del dispositivo',
            so: 'Sistema operativo',
            ip: 'IP local',
            agente: 'Versión del agente',
            ultimoEscaneo: 'Último escaneo',
            amenazas: 'Amenazas detectadas',
            proteccion: 'Protección en tiempo real'
          },
          accion: {
            detalles: 'Ver detalles',
            escanear: 'Escanear',
            pausar: 'Pausar protección',
            reanudar: 'Reanudar protección',
            renombrar: 'Renombrar',
            desvincular: 'Desvincular',
            guardar: 'Guardar',
            cancelar: 'Cancelar'
          },
          nuevo: {
            nombre: 'Nombre del dispositivo',
            tipo: 'Tipo de dispositivo',
            pc: 'PC',
            mac: 'Mac',
            android: 'Android',
            ios: 'iOS'
          },
          estado: {
            activo: 'Activo',
            pendiente: 'Pendiente'
          },
          proteccion: {
            activa: 'Activa',
            pausada: 'Pausada'
          },
          mensaje: {
            dispositivoAgregado: 'Dispositivo agregado correctamente.',
            dispositivoDesvinculado: 'Dispositivo desvinculado. Cupo liberado.',
            dispositivoRenombrado: 'Dispositivo renombrado.',
            proteccionPausada: 'Protección pausada.',
            proteccionReanudada: 'Protección reanudada.',
            escaneoIniciado: 'Escaneo iniciado en {nombre}.',
            escaneoCompletado: 'Escaneo completado en {nombre}.',
            demoRestablecida: 'Datos restablecidos a valores iniciales.'
          }
        }
      },
      hosting: {
        activo: 'Activo · Demo',
        panel: 'Panel:',
        usuario: 'Usuario:',
        ftp: 'FTP / SSH:',
        dominio: 'Dominio:',
        ssl: 'SSL: Activo · HTTPS',
        correos: 'Correos corporativos:',
        respaldo: 'Respaldo:',
        renovacion: 'Renovación:',
        almacenamiento: 'Almacenamiento SSD NVMe',
        btnAbrirPanel: 'Abrir mi panel simulado',
        btnVerificarHttps: 'Verificar HTTPS',
        httpsActivo: 'HTTPS activo: candado válido en {sitio} (renovación automática).',
        cargandoPanel: 'Cargando cPanel...',
        panelAbierto: 'Panel cPanel abierto (simulado)',
        sshActivo: 'SSH activo (puerto 22)',
        phpActivo: 'PHP 8.2/8.3 disponible',
        mysqlActivo: 'MySQL/MariaDB activo',
        btnCrearCorreo: 'Crear correo demo',
        correoCreado: 'Correo corporativo creado',
        btnVerRespaldos: 'Ver respaldos',
        respaldosDisponibles: 'Respaldos automáticos disponibles:',
        buscarFunciones: 'Buscar funciones...',
        catBasesDatos: 'Bases de datos',
        catCorreos: 'Correos',
        catArchivos: 'Archivos',
        catSeguridad: 'Seguridad',
        catMetricas: 'Métricas',
        catAvanzado: 'Avanzado',
        catDominios: 'Dominios',
        catBackups: 'Respaldos',
        items: 'elementos',
        usado: 'Usado',
        dominiosActivos: 'Dominios activos',
        uptime: 'Uptime',
        verLogs: 'Ver logs',
        terminal: 'Terminal'
      },
      cerrar: 'Cerrar',
      btnSimularPago: 'Simular pago exitoso (Ver servicio activo)'
    },

    // ---------- CATALOGO_SERVICIOS (service data) ----------
    catalogoServicios: {
      'Hosting Básico': {
        badge: 'Hosting',
        desc: 'Pensado para portafolios, landing pages y proyectos personales que necesitan estabilidad, velocidad SSD y configuración sencilla.',
        specs: [
          '5 GB de almacenamiento SSD NVMe de alta velocidad',
          '1 dominio incluido o conectado sin costo adicional',
          'Certificado SSL HTTPS gratuito con renovación automática',
          'Hasta 5 cuentas de correo corporativo personalizadas',
          'Soporte en español para subir tu primera web'
        ]
      },
      'Hosting Pro': {
        badge: 'Hosting',
        desc: 'Para tiendas, emprendimientos o múltiples proyectos web con alto tráfico y necesidad de respaldo constante.',
        specs: [
          '20 GB de almacenamiento SSD NVMe',
          'Hasta 5 dominios alojados en la misma cuenta',
          'Certificados SSL ilimitados y copias de seguridad diarias',
          'Cuentas de correo corporativo ilimitadas',
          'Soporte prioritario por WhatsApp y correo'
        ]
      },
      'VPN Personal': {
        badge: 'VPN',
        desc: 'Gestión de licencia y generación de configuración WireGuard lista para importar en la app oficial (requiere nodo WireGuard activo).',
        specs: [
          'Licencia vinculada a 1 dispositivo (PC, Mac, Android o iOS)',
          'Catálogo de nodos WireGuard (Miami, Bogotá, Madrid) en modo prueba/mantenimiento hasta desplegar VPS propio',
          'Sin límite de velocidad impuesto por la app',
          'Política sin registros en el túnel (no aplica a comprobantes de pago/facturación)',
          'Guía paso a paso de activación'
        ]
      },
      'VPN Familiar': {
        badge: 'VPN',
        desc: 'Ideal para trabajo remoto, grupos de estudio o proteger todos tus dispositivos del hogar al mismo tiempo.',
        specs: [
          'Hasta 5 dispositivos conectados en simultáneo',
          'Kill Switch automático para evitar fugas de conexión',
          'Servidores de alta velocidad en América, Europa y Asia',
          'Bloqueador integrado de rastreadores y sitios maliciosos',
          'Soporte prioritario para configuración en routers o PC'
        ]
      },
      'Cloud Storage 100 GB': {
        badge: 'Cloud',
        desc: 'Mantén tus trabajos universitarios, fotos y documentos respaldados en la nube con acceso desde cualquier lugar.',
        specs: [
          '100 GB de espacio privado en la nube',
          'Respaldo automático desde celular y computador',
          'Compartición de archivos mediante enlaces seguros',
          'Acceso web y app multiplataforma',
          'Recuperación de archivos borrados hasta por 30 días'
        ]
      },
      'Cloud Storage 1 TB': {
        badge: 'Cloud',
        desc: 'Capacidad amplia para editores, desarrolladores y equipos remotos que manejan archivos pesados.',
        specs: [
          '1 TB (1.000 GB) de almacenamiento en la nube',
          'Sincronización en tiempo real entre múltiples equipos',
          'Cifrado AES-256 en reposo y tránsito',
          'Historial de versiones para recuperar cambios anteriores',
          'Soporte dedicado para migración inicial de carpetas'
        ]
      },
      'Dominio .com': {
        badge: 'Dominios',
        desc: 'La extensión comercial más reconocida del mundo para darle identidad profesional a tu proyecto o negocio.',
        specs: [
          'Registro por 1 año a tu nombre',
          'Gestión de registros DNS incluida sin costo',
          'Protección de privacidad WHOIS para ocultar tus datos',
          'Configuración asistida hacia tu hosting o Cloudflare Pages',
          'Recordatorio previo antes de la fecha de renovación'
        ]
      },
      'Dominio .co': {
        badge: 'Dominios',
        desc: 'Posiciona tu marca en Colombia o a nivel startup con una extensión corta, moderna y confiable.',
        specs: [
          'Registro inmediato por 1 año',
          'Ideal para empresas colombianas y proyectos tech',
          'Panel DNS completo y redirección web gratuita',
          'Soporte local en español para conexión de dominio',
          'Opción de renovación automática anual'
        ]
      },
      'Certificado SSL': {
        badge: 'Seguridad',
        desc: 'Activa el candado HTTPS en tu sitio web, protege formularios y evita alertas de «sitio no seguro» en Chrome.',
        specs: [
          'Cifrado SSL/TLS de 256 bits',
          'Instalación asistida en tu servidor o hosting',
          'Compatible con navegadores de escritorio y móviles',
          'Mejora la confianza de tus clientes y el SEO en Google',
          'Renovación y validación guiada cada año'
        ]
      },
      'Seguridad y Respaldo Gestionado': {
        badge: 'Seguridad',
        desc: 'Gestión de licencias y panel de control para tus equipos. Motor antivirus propio y protección en tiempo real en desarrollo (actualmente en modo demostración).',
        specs: [
          'Licencia para 3 dispositivos por 1 año (gestión de dispositivos en el panel)',
          'Panel de administración: agregar, renombrar, desvincular y dar seguimiento a hasta 3 dispositivos',
          'Windows Defender + Firewall de Windows + revisión y soporte para 3 dispositivos',
          'Motor antivirus propio, escudo activo y anti-phishing en desarrollo; mientras se lanza, se recomienda mantener protección local activa',
          'Renovación de licencia y soporte para la configuración y el primer uso del panel'
        ]
      }
    },

    // ---------- cotizacion.html ----------
    cotizacion: {
      titulo: 'Pedir y pagar tu servicio — Kloud.co',
      desc: 'Pide tu servicio Kloud.co en minutos: hosting, VPN, dominios, cloud y seguridad. Pagos por Nequi o Bancolombia.',
      btnVolver: 'Volver al inicio',
      formTitulo: 'Pedir y pagar tu servicio',
      formSub: 'Solo necesitas tu nombre, un contacto y el servicio. Te enviamos los datos de pago (Nequi o Bancolombia) y envías el comprobante por WhatsApp.',
      lblNombre: 'Tu nombre',
      phNombre: 'Ej: María Pérez',
      lblContacto: 'WhatsApp o correo',
      phContacto: '300 123 4567 o tu@correo.com',
      lblServicio: 'Servicio que quieres',
      phServicio: 'Selecciona un servicio...',
      lblPago: '¿Cómo vas a pagar?',
      ayudaPago: 'Al enviar te confirmamos el número o la cuenta para transferir.',
      lblMensaje: 'Mensaje (opcional)',
      phMensaje: 'Algo que debamos saber...',
      btnEnviarWA: 'Mándalo a WhatsApp',
      btnCorreo: 'o envíalo por correo',
      exito: 'Pedido registrado. Te contactaremos para completar el pago.',
      metodoNequi: 'Nequi',
      metodoBancolombia: 'Bancolombia',
      alertCampos: 'Completa tu nombre, tu WhatsApp o correo y el servicio para enviar el pedido.',
      exitoServidor: 'Pedido {id} registrado. Te contactaremos por {canal} con los datos de pago ({metodo}). Guarda tu número de orden.',
      exitoWA: 'Pedido {id} listo: te abrimos WhatsApp para enviarlo. Te contactaremos por {canal} con los datos de pago ({metodo}). Si no se abrió tu WhatsApp, usa la opción de correo de abajo.',
      correoAsunto: 'Pedido {id} — Kloud.co'
    },

    // ---------- Portal de cliente ----------
    cliente: {
      titulo: 'Mi cuenta — Kloud.co',
      h1: 'Mi cuenta',
      sub: 'Consulta tus pedidos, estado de servicios y descarga tus facturas.',
      lblOrden: 'Número de orden o correo',
      phOrden: 'Ej: KLD-AB12 o tu@correo.com',
      btnIngresar: 'Ingresar',
      lblToken: 'O accede con tu token de cliente',
      phToken: 'Token de acceso',
      btnToken: 'Ingresar con token',
      avisoNoSesion: 'Ingresa tu número de orden o correo para ver tus pedidos.',
      sinPedidos: 'Aún no tienes pedidos registrados.',
      pedidosEncontrados: '{n} pedido(s) encontrado(s).',
      fecha: 'Fecha:',
      cliente: 'Cliente:',
      servicios: 'Servicio(s):',
      total: 'Total:',
      estado: 'Estado:',
      estadoPendiente: 'Pendiente',
      estadoPagado: 'Pagado',
      estadoActivo: 'Activo',
      estadoSuspendido: 'Suspendido',
      btnDescargarFactura: 'Descargar factura',
      btnVerDetalles: 'Ver detalles',
      btnVolverInicio: 'Volver al inicio',
      btnCerrarSesion: 'Cerrar sesión',
      facturaTitulo: 'FACTURA',
      facturaNumero: 'Número de factura:',
      facturaFecha: 'Fecha:',
      facturaCliente: 'Cliente:',
      facturaContacto: 'Contacto:',
      facturaServicios: 'Servicios:',
      facturaSubtotal: 'Subtotal:',
      facturaDescuento: 'Descuento:',
      facturaTotal: 'TOTAL:',
      facturaMetodo: 'Método de pago:',
      facturaNotas: 'Notas:',
      facturaGracias: 'Gracias por confiar en Kloud.co.',
      serviciosActivos: 'Tus servicios activos',
      sinServiciosActivos: 'No tienes servicios activos aún.',
      btnRenovar: 'Renovar',
      btnSoporte: 'Soporte por WhatsApp'
    },

    // ---------- Cotizador avanzado ----------
    cotizador: {
      titulo: 'Cotizador interactivo',
      subtitulo: 'Selecciona los servicios que necesitas y calcula tu paquete al instante.',
      lblServicios: 'Selecciona tus servicios',
      btnAgregarServicio: 'Agregar servicio',
      btnQuitarServicio: 'Quitar servicio',
      resumenPaquete: 'Resumen de tu paquete',
      subtotal: 'Subtotal:',
      descuento: 'Descuento por paquete:',
      total: 'TOTAL ESTIMADO:',
      periodoMes: '/ mes',
      periodoAnio: '/ año',
      btnCotizar: 'Solicitar cotización de este paquete',
      btnPdf: 'Descargar cotización (PDF)',
      btnWhatsApp: 'Enviar por WhatsApp',
      btnCorreo: 'Enviar por correo',
      desc2Servicios: '2 servicios: 5% de descuento',
      desc3Servicios: '3 o más servicios: 10% de descuento',
      desc5Servicios: '5 o más servicios: 15% de descuento',
      alertSeleccion: 'Selecciona al menos un servicio para continuar.',
      exitoCotizacion: 'Cotización {id} generada. Te contactaremos para confirmar el pago.',
      lblNombre: 'Tu nombre',
      lblContacto: 'WhatsApp o correo de contacto',
      phNombre: 'Ej. Juan Pérez',
      phContacto: 'Ej. 3001234567 o juan@email.com',
      alertContacto: 'Completa tu nombre y un contacto (WhatsApp o correo) para enviar la cotización.',
      buscarPlaceholder: 'Buscar por nombre o categoría...',
      ordenLabel: 'Ordenar por',
      ordenAria: 'Ordenar por',
      ordenDefecto: 'Por defecto',
      ordenAsc: 'Menor precio',
      ordenDesc: 'Mayor precio',
      periodoLabel: 'Periodicidad',
      periodoAria: 'Periodicidad',
      periodoTodos: 'Todo',
      periodoMes: 'Mensual',
      periodoAnio: 'Anual',
      btnLimpiar: 'Limpiar filtros',
      btnVerTodos: 'Ver todos los servicios',
      alertVacio: 'No hay servicios que coincidan con tu filtro.'
    },

    // ---------- legal.html ----------
    legal: {
      titulo: 'Términos, privacidad y reembolsos — Kloud.co',
      desc: 'Términos del servicio, política de privacidad y política de reembolsos de Kloud.co.',
      h1: 'Términos, privacidad y reembolsos',
      intro: 'Última actualización: 15 de diciembre de 2026. Kloud.co es una marca colombiana de servicios digitales: hosting, dominios, VPN, almacenamiento en la nube y seguridad (SSL y antivirus). Al pedir un servicio aceptas estas condiciones.',
      seccionTerminos: '1. Términos del servicio',
      seccionPrivacidad: '2. Política de privacidad',
      seccionReembolsos: '3. Reembolsos',
      terminos: {
        titulo: '1. Términos del servicio',
        precios: { strong: 'Precios y periodos.', desc: 'Los precios se muestran en pesos colombianos (COP) y su equivalente en dólares (USD) como referencia (~$3.500 COP por USD). Cada servicio indica su periodo: por mes o por año.' },
        pagos: { strong: 'Pagos.', desc: 'Aceptamos pagos por Nequi y Bancolombia (COP), además de métodos internacionales como PayPal, tarjeta Visa/Mastercard y transferencia en USD (Wise o Payoneer), procesados en USD a través de plataformas externas seguras. La web no almacena números de tarjeta ni credenciales de pago. Tu servicio se activa una vez confirmamos el pago; nuestra meta es activarlo el mismo día, en menos de 2 horas en horario de atención.' },
        entrega: { strong: 'Entrega.', desc: 'Todos los servicios son digitales: te enviamos accesos, datos de configuración y, cuando aplica, el enlace a tu panel por WhatsApp o correo. En servicios con acompañamiento (instalación y configuración inicial) te ayudamos paso a paso hasta dejarlo funcionando.' },
        renovaciones: { strong: 'Renovaciones.', desc: 'Cada servicio cubre el periodo pagado. Te avisaremos antes del vencimiento para que renueves; si no renuevas, el servicio se suspende al vencer el periodo, sin cobros automáticos sorpresa.' },
        usoaceptable: { strong: 'Uso aceptable.', desc: 'No prestamos servicios para actividades ilegales, spam, fraude o contenido que infrinja derechos de terceros. Si detectamos un uso así podemos suspender el servicio sin reembolso.' },
        dominios: { strong: 'Dominios.', desc: 'El registro de dominios depende del registrador y de la disponibilidad del nombre. La gestión DNS básica y la configuración asistida están incluidas según el plan contratado.' },
        soporte: { strong: 'Soporte.', desc: 'Atendemos por WhatsApp y correo, en español, en el horario publicado en la web.' }
      },
      privacidad: {
        titulo: '2. Política de privacidad',
        datos: { strong: 'Datos que recogemos.', desc: 'Solo los necesarios para atender tu pedido: nombre, WhatsApp o correo de contacto, servicio solicitado, método de pago elegido y notas que nos envíes en el formulario. La web no almacena números de tarjeta ni credenciales de pago; los pagos se procesan mediante plataformas externas seguras.' },
        usos: { strong: 'Cómo los usamos.', desc: 'Para gestionar tu pedido, confirmar pagos, activar y dar soporte a tus servicios, y enviarte avisos de renovación. No vendemos ni cedemos tus datos a terceros con fines publicitarios.' },
        canales: { strong: 'Canales.', desc: 'Los pedidos llegan por WhatsApp o correo según la opción que elijas en el formulario. Los comprobantes de pago los compartes tú directamente en la conversación.' },
        medicion: { strong: 'Medición web.', desc: 'Podemos usar Google Analytics para entender visitas y mejorar la web, con datos seudonimizados (sin nombres ni contactos).' },
        derechos: { strong: 'Tus derechos.', desc: 'De acuerdo con la Ley 1581 de 2012 (habeas data en Colombia), puedes conocer, actualizar o eliminar tus datos personales escribiéndonos a {email}.' }
      },
      pPrecios: 'Precios y periodos. Los precios se muestran en pesos colombianos (COP) y su equivalente en dólares (USD) como referencia (~$3.500 COP por USD). Cada servicio indica su periodo: por mes o por año.',
      pPagos: 'Pagos. Aceptamos pagos por Nequi y Bancolombia (COP), además de métodos internacionales como PayPal, tarjeta Visa/Mastercard y transferencia en USD (Wise o Payoneer), procesados en USD a través de plataformas externas seguras. La web no almacena números de tarjeta ni credenciales de pago. Tu servicio se activa una vez confirmamos el pago; nuestra meta es activarlo el mismo día, en menos de 2 horas en horario de atención.',
      pEntrega: 'Entrega. Todos los servicios son digitales: te enviamos accesos, datos de configuración y, cuando aplica, el enlace a tu panel por WhatsApp o correo. En servicios con acompañamiento (instalación y configuración inicial) te ayudamos paso a paso hasta dejarlo funcionando.',
      pRenovaciones: 'Renovaciones. Cada servicio cubre el periodo pagado. Te avisaremos antes del vencimiento para que renueves; si no renuevas, el servicio se suspende al vencer el periodo, sin cobros automáticos sorpresa.',
      pUso: 'Uso aceptable. No prestamos servicios para actividades ilegales, spam, fraude o contenido que infrinja derechos de terceros. Si detectamos un uso así podemos suspender el servicio sin reembolso.',
      pDominios: 'Dominios. El registro de dominios depende del registrador y de la disponibilidad del nombre. La gestión DNS básica y la configuración asistida están incluidas según el plan contratado.',
      pSoporte: 'Soporte. Atendemos por WhatsApp y correo, en español, en el horario publicado en la web.',
      pDatos: 'Datos que recogemos. Solo los necesarios para atender tu pedido: nombre, WhatsApp o correo de contacto, servicio solicitado, método de pago elegido y notas que nos envíes en el formulario. La web no almacena números de tarjeta ni credenciales de pago; los pagos se procesan mediante plataformas externas seguras.',
      pUsoDatos: 'Cómo los usamos. Para gestionar tu pedido, confirmar pagos, activar y dar soporte a tus servicios, y enviarte avisos de renovación. No vendemos ni cedemos tus datos a terceros con fines publicitarios.',
      pCanales: 'Canales. Los pedidos llegan por WhatsApp o correo según la opción que elijas en el formulario. Los comprobantes de pago los compartes tú directamente en la conversación.',
      pMedicion: 'Medición web. Podemos usar Google Analytics para entender visitas y mejorar la web, con datos seudonimizados (sin nombres ni contactos).',
      pDerechos: 'Tus derechos. De acuerdo con la Ley 1581 de 2012 (habeas data en Colombia), puedes conocer, actualizar o eliminar tus datos personales escribiéndonos a {email}.',
      pNoActivado: 'Servicio aún no activado: si todavía no hemos activado tu servicio, el reembolso es del 100% del pago.',
      pActivado: 'Servicio ya activado: se reembolsa el tiempo no disfrutado. El tiempo ya usado del periodo contratado no es reembolsable.',
      pDominiosRegistrados: 'Dominios ya registrados: no son reembolsables, porque el costo ante el registrador no se puede recuperar una vez registrado el nombre.',
      pEjecutados: 'Servicios ya ejecutados: las instalaciones y configuraciones ya realizadas no son reembolsables, salvo falla comprobable de nuestra parte que no logremos corregir.',
      pComoPedirlo: 'Cómo pedirlo. Escríbenos por WhatsApp o al correo con tu número de orden (KLD-XXXX). El reembolso se hace por el mismo medio de pago, en un plazo máximo de 5 días hábiles desde la aprobación.'
    },

    // ---------- admin.html ----------
    admin: {
      titulo: 'Pedidos — Kloud.co Admin',
      h1: 'Kloud.co — Pedidos',
      sub: 'Panel privado. Ingresa tu ADMIN_TOKEN (el mismo que pusiste en Render/Atlas) para ver los pedidos guardados en MongoDB.',
      placeholderToken: 'ADMIN_TOKEN',
      btnCargar: 'Ver pedidos',
      aviso: 'Abre esta página desde la URL de tu backend desplegado (ej. https://kloud-backend.onrender.com/admin.html). Si la abres desde GitHub Pages, no habrá servidor que responda.',
      cargando: 'Cargando pedidos…',
      sinPedidos: 'Token aceptado. Todavía no hay pedidos guardados.',
      pedidosEncontrados: '{n} pedido(s) encontrado(s).',
      fecha: 'Fecha:',
      cliente: 'Cliente:',
      servicios: 'Servicio(s):',
      total: 'Total:',
      errorToken: 'Escribe tu ADMIN_TOKEN para continuar.',
      errorCargar: 'No se pudieron cargar los pedidos ({msg}). Verifica que el ADMIN_TOKEN sea correcto y que estés en la URL del backend desplegado, no en GitHub Pages.',
      notas: 'Notas:'
    },

    // ---------- drive.html ----------
    drive: {
      titulo: 'Kloud Drive — Almacenamiento en la Nube',
      buscar: 'Buscar en tu unidad...',
      respaldoActivo: 'Respaldo activo',
      subirArchivo: 'Subir archivo',
      miUnidad: 'Mi Unidad',
      respaldos: 'Respaldos',
      papelera: 'Papelera',
      almacenamiento: 'Almacenamiento',
      archivoSingular: '{n} archivo',
      archivoPlural: '{n} archivos',
      usadosDe: 'usados de {cap}',
      vacio: 'No hay archivos aún. Haz clic en <strong>+ Subir archivo</strong> para respaldarlos.',
      eliminar: 'Eliminar'
    },

    // ---------- Panels (shared labels) ----------
    panel: {
      resumen: 'Resumen',
      datos: 'Datos de acceso',
      archivos: 'Archivos',
      correos: 'Correos corporativos',
      ssl: 'SSL / HTTPS',
      hostingActivo: '¡Tu hosting está activo!',
      orden: 'Orden {ordenId} · Plan {planNombre}',
      precioRenovacion: 'Precio {precio} · Se renueva el {fecha}',
      btnVerSitio: 'Ver mi sitio',
      btnVerificarHttps: 'Verificar HTTPS',
      datosAcceso: 'Datos de tu hosting ya creado',
      planContratado: 'Plan contratado',
      numOrden: 'Orden',
      panelControl: 'Panel de control',
      usuario: 'Usuario',
      contrasena: 'Contraseña',
      ftp: 'FTP / SSH',
      dominioPrincipal: 'Dominio principal',
      dominiosIncluidos: 'Dominios incluidos',
      sslActivo: 'Certificado SSL',
      renovacion: 'Renovación',
      recursos: 'Recursos de tu plan',
      almacenamiento: 'Almacenamiento SSD NVMe',
      correosCorporativos: 'Correos corporativos',
      dominios: 'Dominios',
      herramientas: 'Herramientas de tu hosting',
      adminArchivos: 'Administrador de archivos',
      basesDatos: 'Bases de datos',
      dominiosDNS: 'Dominios y DNS',
      certificadoSSL: 'Certificado SSL',
      copiasSeguridad: 'Copias de seguridad',
      soporte: 'Soporte Kloud.co',
      btnCrearCorreo: 'Crear correo (demo)',
      phCorreo: 'ej: contacto, ventas, info...',
      correosTitulo: 'Correos corporativos — {limite}',
      dominioResumen: '{dominio}',
      dominioDetalle: 'Orden {ordenId} · Plan {planNombre} ({nota}) · Registrado',
      dominioVencimiento: 'Vence el {fecha} · Precio {precio}',
      zonaDNS: 'Zona DNS de tu dominio',
      tipo: 'Tipo',
      nombre: 'Nombre',
      valor: 'Valor',
      ttl: 'TTL',
      dnsNota: 'La gestión DNS está incluida sin costo. Estos registros ya apuntan tu dominio a tu hosting Kloud.co.',
      propagacion: 'Propagación en el mundo',
      propagacionDesc: 'Cuando registras un dominio, este puede tardar unas horas en verse en todo el mundo. Compruébalo:',
      btnComprobar: 'Comprobar ahora (demo)',
      renovacionAuto: 'Renovación automática',
      renovacionAutoDesc: 'Renueva {precio} antes de que venza, sin perder tu dominio.',
      privacidadWhois: 'Protección de privacidad WHOIS',
      privacidadWhoisDesc: 'Oculta tus datos personales en el registro público del dominio.',
      recordatorioCorreo: 'Recordatorio por correo',
      recordatorioCorreoDesc: 'Aviso previo a la fecha de renovación.',
      estadoProteccion: 'Estado de protección',
      proteccionActiva: 'Activa, sin amenazas',
      licencia: 'Licencia',
      activado: 'Activado',
      vence: 'Vence',
      sitioProtegido: 'Sitio protegido',
      cifrado: 'Cifrado',
      dispositivos: 'Dispositivos',
      ultimaActualizacion: 'Última actualización',
      analisisEquipo: 'Análisis del equipo',
      analisisDesc: 'Simulación de análisis: escanea archivos, procesos y conexiones en busca de virus, ransomware y malware (demo: motor antivirus y protección en desarrollo).',
      btnEjecutarAnalisis: 'Ejecutar análisis rápido',
      modulos: 'Módulos de protección',
      dispositivosTitulo: 'Tus dispositivos',
      btnRenovar: 'Renovar',
      btnHttps: 'Verificar HTTPS',
      conexion: 'Conexión',
      emisor: 'Emisor',
      renovacionSSL: 'Renovación',
      sslNota: 'Con el certificado instalado, tus visitantes ven el candado y no la alerta de «sitio no seguro».',
      demo: 'DEMO · SIMULACIÓN',
      activo: 'Activo',
      registrado: 'Registrado',
      protegido: 'Protegido',
      mensajeDemoPrefijo: '✓',
      msgHostingActivo: '{sitio} ya está en línea con este hosting (página de demostración).',
      msgHttps: 'HTTPS activo: candado válido en {sitio}, renovación automática.',
      msgDNS: 'DNS propagado correctamente: {dominio} ya resuelve a 190.85.12.40 en todo el mundo.',
      msgRenovacion: '{plan} vence el {fecha}: te avisaremos antes de la renovación (demo).',
      msgModulo: 'Módulo {nombre} {estado} (demo).',
      msgCorreo: 'Correo {correo} creado (demo).',
      msgLimiteCorreos: 'Tu plan {plan} permite {limite} correos: ya llegaste al límite (demo).',
      msgSoloNombre: 'Escribe solo el nombre del correo (ej: ventas).',
      msgSitioConectado: '{dominio} ya está conectado a tu hosting (registro A → 190.85.12.40). En producción aquí se abriría tu panel de hosting.',
      msgRenovacionAuto: 'Renovación automática activada: tu dominio no caducará por olvido.',
      msgRenovacionAutoDesact: 'Renovación automática desactivada: te avisaremos antes de que venza.',
      msgWhois: 'Privacidad WHOIS activada: tus datos quedan ocultos.',
      msgWhoisDesact: 'Privacidad WHOIS desactivada (demo).',
      msgAviso: 'Recordatorio por correo activado.',
      msgAvisoDesact: 'Recordatorio por correo desactivado (demo).',
      msgAnalisisCurso: 'Análisis rápido en curso (demo)…',
      msgAnalisisCompletado: 'Análisis rápido terminado: sistema limpio, 0 amenazas (demo).',
      scanCompletado: 'Análisis completado.',
      scanResultado: 'Sistema limpio · 0 amenazas encontradas. Archivos revisados y módulos activos. Esto es una simulación sin escaneo real.',
      paso1: 'Analizando archivos y programas…',
      paso2: 'Revisando procesos en memoria…',
      paso3: 'Comprobando conexiones y descargas…',
      paso4: 'Simulando búsqueda de ransomware y phishing…',
      respaldoTexto: 'Tu sitio queda respaldado según tu plan (demo).'
    },

    // ---------- extension-vpn ----------
    vpn: {
      titulo: 'Kloud.co VPN',
      desconectado: 'Desconectado',
      conectado: 'Conectado',
      conexionSinCifrar: 'Conexión sin cifrar · Activa la VPN',
      servidor: 'Servidor',
      claveLicencia: 'Clave de licencia',
      phClave: 'Ej: KLD-VPN-GSZ62C',
      killSwitch: 'Kill Switch automático',
      bloqueoRastreadores: 'Bloqueo de rastreadores',
      ipProtegida: 'IP protegida: 10.8.0.2 · {servidor}',
      tooltip: 'Escríbenos'
    },

    // ---------- server API ----------
    server: {
      tokenInvalido: 'Token de administrador inválido o no configurado.',
      camposObligatorios: 'Nombre, contacto y al menos un servicio son obligatorios.',
      accesoDenegado: 'Acceso denegado',
      archivoNoEncontrado: 'Archivo no encontrado'
    },

    // ---------- Legal / Términos ----------
    legal: {
      titulo: 'Términos, privacidad y reembolsos — Kloud.co',
      intro: 'Última actualización: 15 de diciembre de 2026. Kloud.co es una marca colombiana de servicios digitales: hosting, dominios, VPN, almacenamiento en la nube y seguridad (SSL y antivirus). Al pedir un servicio aceptas estas condiciones.',
      terminos: {
        titulo: '1. Términos del servicio',
        precios: { strong: 'Precios y periodos.', desc: 'Los precios se muestran en pesos colombianos (COP) y su equivalente en dólares (USD) como referencia (~$3.500 COP por USD). Cada servicio indica su periodo: por mes o por año.' },
        pagos: { strong: 'Pagos.', desc: 'Aceptamos pagos por Nequi y Bancolombia. Otros métodos (tarjeta, PSE u otros) se anunciarán en la web cuando estén disponibles. Tu servicio se activa una vez confirmemos el pago; nuestra meta es activarlo el mismo día, en menos de 2 horas en horario de atención.' },
        entrega: { strong: 'Entrega.', desc: 'Todos los servicios son digitales: te enviamos accesos, datos de configuración y, cuando aplica, el enlace a tu panel por WhatsApp o correo. En servicios con acompañamiento (instalación y configuración inicial) te ayudamos paso a paso hasta dejarlo funcionando.' },
        renovaciones: { strong: 'Renovaciones.', desc: 'Cada servicio cubre el periodo pagado. Te avisaremos antes del vencimiento para que renueves; si no renuevas, el servicio se suspende al vencer el periodo, sin cobros automáticos sorpresa.' },
        usoaceptable: { strong: 'Uso aceptable.', desc: 'No prestamos servicios para actividades ilegales, spam, fraude o contenido que infrinja derechos de terceros. Si detectamos un uso así podemos suspender el servicio sin reembolso.' },
        dominios: { strong: 'Dominios.', desc: 'El registro de dominios depende del registrador y de la disponibilidad del nombre. La gestión DNS básica y la configuración asistida están incluidas según el plan contratado.' },
        soporte: { strong: 'Soporte.', desc: 'Atendemos por WhatsApp y correo, en español, en el horario publicado en la web.' }
      },
      privacidad: {
        titulo: '2. Política de privacidad',
        datos: { strong: 'Datos que recogemos.', desc: 'Solo los necesarios para atender tu pedido: nombre, WhatsApp o correo de contacto, servicio solicitado, método de pago elegido y notas que nos envíes en el formulario. La web no almacena números de tarjeta ni contraseñas de tus servicios.' },
        usos: { strong: 'Cómo los usamos.', desc: 'Para gestionar tu pedido, confirmar pagos, activar y dar soporte a tus servicios, y enviarte avisos de renovación. No vendemos ni cedemos tus datos a terceros con fines publicitarios.' },
        canales: { strong: 'Canales.', desc: 'Los pedidos llegan por WhatsApp o correo según la opción que elijas en el formulario. Los comprobantes de pago los compartes tú directamente en la conversación.' },
        medicion: { strong: 'Medición web.', desc: 'Podemos usar Google Analytics para entender visitas y mejorar la web, con datos seudonimizados (sin nombres ni contactos).' },
        derechos: { strong: 'Tus derechos.', desc: 'De acuerdo con la Ley 1581 de 2012 (habeas data en Colombia), puedes conocer, actualizar o eliminar tus datos personales escribiéndonos a juanjose.correa.villany@gmail.com.' }
      },
      reembolsos: {
        titulo: '3. Reembolsos',
        noactivado: { strong: 'Servicio aún no activado:', desc: 'si todavía no hemos activado tu servicio, el reembolso es del 100% del pago.' },
        activado: { strong: 'Servicio ya activado:', desc: 'se reembolsa el tiempo no disfrutado. El tiempo ya usado del periodo contratado no es reembolsable.' },
        dominios: { strong: 'Dominios ya registrados:', desc: 'no son reembolsables, porque el costo ante el registrador no se puede recuperar una vez registrado el nombre.' },
        ejecutados: { strong: 'Servicios ya ejecutados:', desc: 'las instalaciones y configuraciones ya realizadas no son reembolsables, salvo falla comprobable de nuestra parte que no logremos corregir.' },
        como: { strong: 'Cómo pedirlo.', desc: 'Escríbenos por WhatsApp o al correo con tu número de orden (KLD-XXXX). El reembolso se hace por el mismo medio de pago, en un plazo máximo de 5 días hábiles desde la aprobación.' }
      }
    }
  },

  en: {
    // ---------- Common / Navbar ----------
    common: {
      marca: 'Kloud.co',
      desc: 'Digital services · Colombia',
      copyright: '© 2026 Kloud.co',
      inicio: 'Home',
      servicios: 'Services',
      nosotros: 'About',
      contacto: 'Contact',
      carrito: 'Package',
      whatsapp: 'Go to WhatsApp',
      instagram: 'Go to Instagram',
      menu: 'Open menu',
      cerrarMenu: 'Close menu',
      detalles: 'Details',
      seguirComprando: 'Keep shopping'
    },

    // ---------- Navbar (referencias para data-i18n="nav.*") ----------
    nav: {
      inicio: 'Home',
      servicios: 'Services',
      nosotros: 'About',
      contacto: 'Contact',
      whatsapp: 'Go to WhatsApp',
      instagram: 'Go to Instagram',
      menu: 'Open menu',
      carrito: 'Package'
    },

    // ---------- Language switcher ----------
    idioma: {
      etiqueta: 'Language:',
      es: 'Spanish',
      en: 'English',
      actual: 'Current language:',
      switcherAria: 'Language selector'
    },

    // ---------- Hero ----------
    hero: {
      titulo: 'Your cloud, your rules.',
      subtitulo: 'Hosting, VPN, domains and cloud · Colombia',
      btnVerServicios: 'View services',
      btnCotizacion: 'Request a quote'
    },

    // ---------- Servicios destacados ----------
    destacados: {
      titulo: 'Featured services.',
      subtitulo: 'Solutions ready to activate today in Colombian pesos or dollars.',
      promo: 'Available now · Kloud guarantee',
      verDetalles: 'View details'
    },

    // ---------- Pagos / Confianza ----------
    pagos: {
      titulo: 'Payment methods in Colombia',
      subtitulo: 'Pay in Colombian pesos (COP) or US dollars (USD) without hassle.',
      nequi: 'Nequi',
      bancolombia: 'Bancolombia',
      tarjeta: 'Card',
      internacionales: 'International payment methods',
      internacionalesDesc: 'We also accept international payments processed in USD.',
      paypal: 'PayPal',
      tarjetaInternacional: 'Visa / Mastercard (international card)',
      transferenciaUsd: 'USD transfer (Wise or Payoneer)'
    },

    // ---------- FAQ ----------
    faq: {
      titulo: 'Frequently asked questions',
      q1: 'How long does service activation take?',
      a1: 'Activation is completed in less than 2 hours once payment is confirmed, with WhatsApp or email support.',
      q2: 'Can I combine several services in one package?',
      a2: 'Yes. In the Services tab you can add domain, hosting, VPN or SSL to your package and send us the complete order in one click.',
      q3: 'Do you help with initial setup?',
      a3: 'Yes, we guide you step by step to get your domain, SSL certificate, email or VPN up and running.',
      q4: 'Are COP prices fixed?'
    },
    q4a: 'We keep reference values updated in Colombian pesos (~$3.500 COP per USD) so you know exactly how much to pay.'
    ,

    // ---------- Cierre ----------
    cierre: {
      titulo: 'Same-day activation.',
      subtitulo: 'Tell us about your project and we will build the plan that suits you best.',
      btnCotizacion: 'Request a quote',
      btnWhatsApp: 'Message',
      btnInstagram: 'Go to Instagram',
      btnCorreo: 'Send email',
      email: 'juanjose.correa.villany@gmail.com',
      instagram: '@kloudcol'
    },

    // ---------- Catálogo ----------
    catalogo: {
      titulo: 'Services catalog',
      subtitulo: 'Filter by category, check details or build your own package',
      filtroTodos: 'All',
      filtroHosting: 'Hosting',
      filtroVpn: 'VPN',
      filtroCloud: 'Cloud',
      filtroDominios: 'Domains',
      filtroSeguridad: 'Security',
      moneda: 'Currency:',
      monedaCop: 'COP',
      monedaUsd: 'USD',
      orden: 'Order: Default',
      ordenAsc: 'Low to high price',
      ordenDesc: 'High to low price',
      btnAgregarTodos: 'Add all',
      badgeHosting: 'Hosting',
      badgeVpn: 'VPN',
      badgeCloud: 'Cloud',
      badgeDominios: 'Domains',
      badgeSeguridad: 'Security',
      btnDetalles: 'Details',
      btnAgregarPaquete: 'Add to package',
      btnSolicitar: 'Request',
      btnWhatsapp: 'WhatsApp',
      btnPedirServicio: 'Order this service',
      btnComprarAhora: 'Buy now',
      btnPruebaCompra: 'View purchase demo',
      btnProbarDemo: 'Try demo',
      etiquetaModoPrueba: 'Demo mode'
    },

    // ---------- Nosotros ----------
    nosotros: {
      titulo: 'About Kloud.co',
      p1: 'Kloud.co was created to make digital infrastructure accessible — hosting, domains, VPN, cloud storage and security — with clear prices in Colombian pesos and direct support.',
      p2: 'No complicated processes or fine print: you choose the service you need, pay with your preferred method, and we help you get it working.',
      valorActivacion: 'Fast activation',
      valorActivacionDesc: 'Go live the same day once your payment is confirmed.',
      valorPrecios: 'Clear prices',
      valorPreciosDesc: 'Visible values in COP and USD with no hidden fees.',
      valorTrato: 'Direct treatment',
      valorTratoDesc: 'Support in Spanish via WhatsApp and email whenever you need help.'
    },

    // ---------- Contacto directo ----------
    contacto: {
      titulo: 'Direct contact',
      subtitulo: 'Write to us through your preferred channel',
      whatsapp: 'WhatsApp',
      whatsappDesc: 'Quick answers to resolve questions about plans, domains or activations.',
      btnAbrirWA: 'Open WhatsApp',
      instagram: 'Instagram',
      instagramDesc: 'Write to us directly at <strong id="correoTexto">@kloudcol</strong>.',
      btnIrIG: 'Go to Instagram',
      notaCotizacion: 'Need a formal quote per service?',
      btnAbrirCotizacion: 'Open quote form'
    },

    // ---------- Footer ----------
    footer: {
      servicios: 'Services',
      nosotros: 'About',
      contacto: 'Contact',
      terminos: 'Terms and privacy',
      admin: 'Admin panel (internal)',
      subtitulo: 'Digital services · Colombia',
      copyright: '© 2026 Kloud.co'
    },

    // ---------- Modal detalles ----------
    modal: {
      titulo: 'Service Name',
      queIncluye: 'What does this plan include?',
      btnAgregarPaquete: 'Add to package',
      btnSolicitarCotizacion: 'Request a quote',
      cerrar: 'Close'
    },

    // ---------- Carrito / Paquete ----------
    carrito: {
      titulo: 'Your Package',
      subtitulo: 'Build your combo and send us the order',
      btnVaciar: 'Clear package',
      btnPagarAhora: 'Pay now (Nequi / Bancolombia)',
      vacioTitulo: 'Your package is empty.',
      vacioDesc: 'Add services from the catalog to quote or order everything together.',
      totalCop: 'Estimated total (COP)',
      totalUsd: 'Equivalent (USD)',
      resumenMensuales: 'Monthly: {total}/month',
      resumenAnuales: 'Yearly: {total}/year',
      btnAgregado: 'Added',
      itemPrecio: '{cop} {periodo} · ≈ ${usd} USD',
      cerrar: 'Close',
      verCatalogo: 'View catalog',
      omitidos: '{n} invalid services were skipped.',
      btnCotizar: 'Request a quote',
    },

    // ---------- WhatsApp flotante ----------
    wa: {
      tooltip: 'Write to us',
      title: 'Contact us on WhatsApp'
    },

    // ---------- Modal pago ----------
    pago: {
      titulo: 'Pay your package',
      total: 'Total to pay:',
      metodoNequi: 'Nequi',
      metodoBancolombia: 'Bancolombia',
      transfiera: 'Transfer to {method} ({holder}):',
      btnCopiar: 'Copy',
      btnEnviarComprobante: 'Send receipt via WhatsApp',
      btnSimular: 'Simulate successful payment (View active service)'
    },

    // ---------- Simulación post-compra ----------
    simulacion: {
      pagoConfirmado: 'Payment confirmed!',
      orden: 'Order',
      estado: 'Status: Active',
      entrega: 'Automatic delivery simulation of your services:',
      vpn: {
        conectado: 'License generated',
        servidor: 'Server:',
        protocolo: 'Protocol:',
        licencia: 'License:',
        ip: 'Virtual IP:',
        dns: 'DNS:',
        descargarConfig: 'Download config (.conf)',
        mostrarQR: 'Show WireGuard QR',
        probarConexion: 'Test connection',
        qrConfig: 'Scan with WireGuard App',
        probando: 'Testing connection...',
        conexionOk: 'Simulated test (demo)',
        sinFugas: 'No DNS/WebRTC leaks'
      },
      cloud: {
        activo: 'Active',
        espacio: 'Available space:',
        usuario: 'User:',
        endpoint: 'S3 Endpoint:',
        region: 'Region:',
        abrirDrive: 'Open Kloud Drive',
        cargando: 'Loading Drive...',
        driveAbierto: 'Drive opened',
        verCredenciales: 'View S3 credentials',
        credencialesS3: 'S3 Credentials (copy for AWS CLI / rclone)',
        copiar: 'Copy',
        subirArchivo: 'Upload demo file',
        subiendo: 'Uploading...',
        subidaOk: 'File uploaded successfully'
      },
      dominios: {
        registrado: 'Registered',
        dominio: 'Domain:',
        dns: 'DNS:',
        vence: 'Expires:',
        porAnio: '(per year)',
        privacidad: 'WHOIS privacy: Activated',
        abrirPanel: 'Open domain panel',
        cargando: 'Loading panel...',
        panelAbierto: 'Domain panel opened',
        dnsRecords: 'Current DNS records:',
        gestionarDns: 'Manage DNS',
        renovar: 'Renew domain',
        renovando: 'Renewing...',
        renovadoOk: 'Domain renewed successfully',
        autoRenovacion: 'Auto-renewal enabled',
        nameservers: 'Nameservers:',
        activo: 'Active',
        privacidadLabel: 'WHOIS Privacy',
        privado: 'Private (protected by Kloud.co)',
        whoisPrivado: 'WHOIS Privacy: ON',
        transferir: 'Transfer domain',
        moverRegistrador: 'Move to another registrar',
        transferInfo: 'Unlock the domain and use the authorization code (EPP) at the new registrar. Transfer adds 1 year to expiration.',
        codigoAuth: 'Authorization code (EPP)'
      },
      seguridad: {
        protegido: 'Protected',
        licencia: 'License:',
        sitio: 'Site: {sitio} · HTTPS active',
        dispositivos: 'Devices: {n} of 3 in use',
        abrirPanel: 'Open security panel',
        cargando: 'Loading panel...',
        panelAbierto: 'Security panel opened',
        verificarSsl: 'Verify SSL',
        descargarCert: 'Download certificate',
        escanearAhora: 'Scan now',
        gestionarDispositivos: 'Manage devices',
        verificando: 'Verifying certificate...',
        sslValido: 'SSL certificate valid',
        hstsActivo: 'HSTS enabled',
        cadenaCompleta: 'Full certificate chain',
        ocspOk: 'OCSP Stapling OK',
        escaneando: 'Scanning system...',
        escaneoCompleto: 'Simulated scan completed - no threats (demo)',
        proteccionTiempoReal: 'Real-time protection: simulated (demo)',
        checkLicencia: 'Simulated management license (demo): 3 devices, 1 year',
        checkEscudo: 'Simulated scan and protection (demo): proprietary engine, active shield and anti-phishing in development',
        checkPhishing: 'Built-in anti-phishing in development; we recommend keeping local protection active while it launches',
        dispositivosGestionados: 'Licensed devices:',
        gestionDispositivos: {
          titulo: 'Device administration',
          volver: 'Back to summary',
          cerrar: 'Close',
          dispositivosUso: 'Devices: {n} of 3 in use',
          agregarDispositivo: '+ Add device',
          cupoCompleto: 'Full quota: unlink a device before adding another.',
          escanearTodos: 'Scan all devices',
          restablecerDemo: 'Reset demo',
          historial: 'Recent activity',
          sinHistorial: 'No activity recorded.',
          detalle: {
            titulo: 'Device details',
            so: 'Operating system',
            ip: 'Local IP',
            agente: 'Agent version',
            ultimoEscaneo: 'Last scan',
            amenazas: 'Threats detected',
            proteccion: 'Real-time protection'
          },
          accion: {
            detalles: 'View details',
            escanear: 'Scan',
            pausar: 'Pause protection',
            reanudar: 'Resume protection',
            renombrar: 'Rename',
            desvincular: 'Unlink',
            guardar: 'Save',
            cancelar: 'Cancel'
          },
          nuevo: {
            nombre: 'Device name',
            tipo: 'Device type',
            pc: 'PC',
            mac: 'Mac',
            android: 'Android',
            ios: 'iOS'
          },
          estado: {
            activo: 'Active',
            pendiente: 'Pending'
          },
          proteccion: {
            activa: 'Active',
            pausada: 'Paused'
          },
          mensaje: {
            dispositivoAgregado: 'Device added successfully.',
            dispositivoDesvinculado: 'Device unlinked. Quota freed.',
            dispositivoRenombrado: 'Device renamed.',
            proteccionPausada: 'Protection paused.',
            proteccionReanudada: 'Protection resumed.',
            escaneoIniciado: 'Scan started on {nombre}.',
            escaneoCompletado: 'Scan completed on {nombre}.',
            demoRestablecida: 'Data reset to initial values.'
          }
        }
      },
      hosting: {
        activo: 'Active · Demo',
        panel: 'Panel:',
        usuario: 'User:',
        ftp: 'FTP / SSH:',
        dominio: 'Domain:',
        ssl: 'SSL: Active · HTTPS',
        correos: 'Corporate emails:',
        respaldo: 'Backup:',
        renovacion: 'Renewal:',
        almacenamiento: 'SSD NVMe storage',
        btnAbrirPanel: 'Open my simulated panel',
        btnVerificarHttps: 'Verify HTTPS',
        httpsActivo: 'HTTPS active: valid padlock on {sitio} (automatic renewal).',
        cargandoPanel: 'Loading cPanel...',
        panelAbierto: 'cPanel opened (simulated)',
        sshActivo: 'SSH active (port 22)',
        phpActivo: 'PHP 8.2/8.3 available',
        mysqlActivo: 'MySQL/MariaDB active',
        btnCrearCorreo: 'Create demo email',
        correoCreado: 'Corporate email created',
        btnVerRespaldos: 'View backups',
        respaldosDisponibles: 'Automatic backups available:',
        buscarFunciones: 'Search functions...',
        catBasesDatos: 'Databases',
        catCorreos: 'Emails',
        catArchivos: 'Files',
        catSeguridad: 'Security',
        catMetricas: 'Metrics',
        catAvanzado: 'Advanced',
        catDominios: 'Domains',
        catBackups: 'Backups',
        items: 'items',
        usado: 'Used',
        dominiosActivos: 'Active domains',
        uptime: 'Uptime',
        verLogs: 'View logs',
        terminal: 'Terminal'
      },
      cerrar: 'Close',
      btnSimularPago: 'Simulate successful payment (View active service)'
    },

    // ---------- CATALOGO_SERVICIOS (service data) ----------
    catalogoServicios: {
      'Hosting Básico': {
        badge: 'Hosting',
        desc: 'Designed for portfolios, landing pages and personal projects that need stability, SSD speed and simple setup.',
        specs: [
          '5 GB of high-speed SSD NVMe storage',
          '1 domain included or connected at no extra cost',
          'Free HTTPS SSL certificate with automatic renewal',
          'Up to 5 personalized corporate email accounts',
          'Support in Spanish to upload your first website'
        ]
      },
      'Hosting Pro': {
        badge: 'Hosting',
        desc: 'For stores, ventures or multiple web projects with high traffic and need for constant backup.',
        specs: [
          '20 GB of SSD NVMe storage',
          'Up to 5 domains hosted in the same account',
          'Unlimited SSL certificates and daily backups',
          'Unlimited corporate email accounts',
          'Priority support via WhatsApp and email'
        ]
      },
      'VPN Personal': {
        badge: 'VPN',
        desc: 'License management and WireGuard config generation ready to import into the official app (requires an active WireGuard node).',
        specs: [
          'License tied to 1 device (PC, Mac, Android or iOS)',
          'WireGuard node catalog (Miami, Bogotá, Madrid) in test/maintenance until own VPS is deployed',
          'No speed limit imposed by the app',
          'No-log tunnel policy (does not apply to payment/invoice receipts)',
          'Step-by-step activation guide'
        ]
      },
      'VPN Familiar': {
        badge: 'VPN',
        desc: 'Ideal for remote work, study groups or protecting all your home devices at the same time.',
        specs: [
          'Up to 5 devices connected simultaneously',
          'Automatic Kill Switch to prevent connection leaks',
          'High-speed servers in the Americas, Europe and Asia',
          'Integrated tracker and malicious site blocker',
          'Priority support for router or PC setup'
        ]
      },
      'Cloud Storage 100 GB': {
        badge: 'Cloud',
        desc: 'Keep your university work, photos and documents backed up in the cloud with access from anywhere.',
        specs: [
          '100 GB of private cloud space',
          'Automatic backup from mobile and computer',
          'File sharing via secure links',
          'Web and cross-platform app access',
          'Deleted file recovery for up to 30 days'
        ]
      },
      'Cloud Storage 1 TB': {
        badge: 'Cloud',
        desc: 'Large capacity for editors, developers and remote teams handling heavy files.',
        specs: [
          '1 TB (1,000 GB) of cloud storage',
          'Real-time synchronization between multiple devices',
          'AES-256 encryption at rest and in transit',
          'Version history to recover previous changes',
          'Dedicated support for initial folder migration'
        ]
      },
      'Dominio .com': {
        badge: 'Domains',
        desc: 'The most recognized commercial extension in the world to give your project or business a professional identity.',
        specs: [
          'Registration for 1 year in your name',
          'DNS record management included at no cost',
          'WHOIS privacy protection to hide your data',
          'Assisted setup to your hosting or Cloudflare Pages',
          'Reminder before the renewal date'
        ]
      },
      'Dominio .co': {
        badge: 'Domains',
        desc: 'Position your brand in Colombia or at startup level with a short, modern and reliable extension.',
        specs: [
          'Immediate registration for 1 year',
          'Ideal for Colombian companies and tech projects',
          'Full DNS panel and free web redirection',
          'Local support in Spanish for domain connection',
          'Annual automatic renewal option'
        ]
      },
      'Certificado SSL': {
        badge: 'Security',
        desc: 'Activate the HTTPS padlock on your website, protect forms and avoid "site not secure" alerts in Chrome.',
        specs: [
          '256-bit SSL/TLS encryption',
          'Assisted installation on your server or hosting',
          'Compatible with desktop and mobile browsers',
          'Improves your customers\' trust and SEO on Google',
          'Guided renewal and validation every year'
        ]
      },
      'Seguridad y Respaldo Gestionado': {
        badge: 'Security',
        desc: 'License management and control panel for your teams. Proprietary antivirus engine and real-time protection in development (currently in demo mode).',
        specs: [
          'License for 3 devices for 1 year (device management in the panel)',
          'Administration panel: add, rename, unlink and track up to 3 devices',
          'Simulated reference scan and protection in demo mode (runs on sample data, not real files)',
          'Proprietary antivirus engine, active shield and anti-phishing in development; while it launches, we recommend keeping local protection active',
          'License renewal and support for panel setup and first use'
        ]
      }
    },

    // ---------- cotizacion.html ----------
    cotizacion: {
      titulo: 'Order and pay for your service — Kloud.co',
      desc: 'Order your Kloud.co service in minutes: hosting, VPN, domains, cloud and security. Payments by Nequi or Bancolombia.',
      btnVolver: 'Back to home',
      formTitulo: 'Order and pay for your service',
      formSub: 'Just your name, a contact and the service. We send you the payment details (Nequi or Bancolombia) and you send the receipt via WhatsApp.',
      lblNombre: 'Your name',
      phNombre: 'Ex: María Pérez',
      lblContacto: 'WhatsApp or email',
      phContacto: '300 123 4567 or you@email.com',
      lblServicio: 'Service you want',
      phServicio: 'Select a service...',
      lblPago: 'How will you pay?',
      ayudaPago: 'When you send, we confirm the number or account to transfer to.',
      lblMensaje: 'Message (optional)',
      phMensaje: 'Anything we should know...',
      btnEnviarWA: 'Send to WhatsApp',
      btnCorreo: 'or send by email',
      exito: 'Order registered. We will contact you to complete the payment.',
      metodoNequi: 'Nequi',
      metodoBancolombia: 'Bancolombia',
      alertCampos: 'Complete your name, your WhatsApp or email and the service to send the order.',
      exitoServidor: 'Order {id} registered. We will contact you by {channel} with the payment details ({method}). Save your order number.',
      exitoWA: 'Order {id} ready: we open WhatsApp to send it. We will contact you by {channel} with the payment details ({method}). If WhatsApp did not open, use the email option below.',
      correoAsunto: 'Order {id} — Kloud.co'
    },

    // ---------- Portal de cliente ----------
    cliente: {
      titulo: 'My account — Kloud.co',
      h1: 'My account',
      sub: 'Check your orders, service status and download your invoices.',
      lblOrden: 'Order number or email',
      phOrden: 'Ex: KLD-AB12 or you@email.com',
      btnIngresar: 'Sign in',
      lblToken: 'Or access with your client token',
      phToken: 'Access token',
      btnToken: 'Sign in with token',
      avisoNoSesion: 'Enter your order number or email to view your orders.',
      sinPedidos: 'You have no orders registered yet.',
      pedidosEncontrados: '{n} order(s) found.',
      fecha: 'Date:',
      cliente: 'Client:',
      servicios: 'Service(s):',
      total: 'Total:',
      estado: 'Status:',
      estadoPendiente: 'Pending',
      estadoPagado: 'Paid',
      estadoActivo: 'Active',
      estadoSuspendido: 'Suspended',
      btnDescargarFactura: 'Download invoice',
      btnVerDetalles: 'View details',
      btnVolverInicio: 'Back to home',
      btnCerrarSesion: 'Sign out',
      facturaTitulo: 'INVOICE',
      facturaNumero: 'Invoice number:',
      facturaFecha: 'Date:',
      facturaCliente: 'Client:',
      facturaContacto: 'Contact:',
      facturaServicios: 'Services:',
      facturaSubtotal: 'Subtotal:',
      facturaDescuento: 'Discount:',
      facturaTotal: 'TOTAL:',
      facturaMetodo: 'Payment method:',
      facturaNotas: 'Notes:',
      facturaGracias: 'Thank you for trusting Kloud.co.',
      serviciosActivos: 'Your active services',
      sinServiciosActivos: 'You have no active services yet.',
      btnRenovar: 'Renew',
      btnSoporte: 'WhatsApp support'
    },

    // ---------- Cotizador avanzado ----------
    cotizador: {
      titulo: 'Interactive quote',
      subtitulo: 'Select the services you need and calculate your package instantly.',
      lblServicios: 'Select your services',
      btnAgregarServicio: 'Add service',
      btnQuitarServicio: 'Remove service',
      resumenPaquete: 'Package summary',
      subtotal: 'Subtotal:',
      descuento: 'Package discount:',
      total: 'ESTIMATED TOTAL:',
      periodoMes: '/ month',
      periodoAnio: '/ year',
      btnCotizar: 'Request quote for this package',
      btnPdf: 'Download quote (PDF)',
      btnWhatsApp: 'Send via WhatsApp',
      btnCorreo: 'Send via email',
      desc2Servicios: '2 services: 5% discount',
      desc3Servicios: '3 or more services: 10% discount',
      desc5Servicios: '5 or more services: 15% discount',
      alertSeleccion: 'Select at least one service to continue.',
      exitoCotizacion: 'Quote {id} generated. We will contact you to confirm payment.',
      lblNombre: 'Your name',
      lblContacto: 'WhatsApp or email',
      phNombre: 'Ex. John Doe',
      phContacto: 'Ex. 3001234567 or john@email.com',
      alertContacto: 'Complete your name and a contact (WhatsApp or email) to send the quote.',
      buscarPlaceholder: 'Search by name or category...',
      ordenLabel: 'Sort by',
      ordenAria: 'Sort by',
      ordenDefecto: 'Default',
      ordenAsc: 'Lowest price',
      ordenDesc: 'Highest price',
      periodoLabel: 'Periodicity',
      periodoAria: 'Periodicity',
      periodoTodos: 'All',
      periodoMes: 'Monthly',
      periodoAnio: 'Yearly',
      btnLimpiar: 'Clear filters',
      btnVerTodos: 'View all services',
      alertVacio: 'No services match your filter.'
    },

    // ---------- legal.html ----------
    legal: {
      titulo: 'Terms, privacy and refunds — Kloud.co',
      desc: 'Terms of service, privacy policy and refund policy of Kloud.co.',
      h1: 'Terms, privacy and refunds',
      intro: 'Last updated: December 15, 2026. Kloud.co is a Colombian digital services brand: hosting, domains, VPN, cloud storage and security (SSL and antivirus). By ordering a service you accept these conditions.',
      seccionTerminos: '1. Terms of service',
      seccionPrivacidad: '2. Privacy policy',
      seccionReembolsos: '3. Refunds',
      pPrecios: 'Prices and periods. Prices are shown in Colombian pesos (COP) and their equivalent in US dollars (USD) as reference (~$3,500 COP per USD). Each service indicates its period: per month or per year.',
      pPagos: 'Payments. We accept payments by Nequi and Bancolombia (COP), as well as international methods such as PayPal, Visa/Mastercard international card and USD transfer (Wise or Payoneer), processed in USD through secure external platforms. The website does not store credit card numbers or payment credentials. Your service is activated once we confirm payment; our goal is to activate it the same day, in less than 2 hours during service hours.',
      pEntrega: 'Delivery. All services are digital: we send you accesses, configuration data and, when applicable, the link to your panel by WhatsApp or email. For services with support (installation and initial setup) we guide you step by step until it is working.',
      pRenovaciones: 'Renewals. Each service covers the paid period. We will notify you before expiration so you can renew; if you do not renew, the service is suspended when the period expires, with no surprise automatic charges.',
      pUso: 'Acceptable use. We do not provide services for illegal activities, spam, fraud or content that infringes third-party rights. If we detect such use we may suspend the service without refund.',
      pDominios: 'Domains. Domain registration depends on the registrar and name availability. Basic DNS management and assisted setup are included according to the contracted plan.',
      pSoporte: 'Support. We serve by WhatsApp and email, in Spanish, during the hours published on the website.',
      pDatos: 'Data we collect. Only what is necessary to handle your order: name, WhatsApp or contact email, service requested, payment method chosen and notes you send us in the form. The website does not store credit card numbers or payment credentials; payments are processed through secure external platforms.',
      pUsoDatos: 'How we use it. To manage your order, confirm payments, activate and support your services, and send you renewal notices. We do not sell or transfer your data to third parties for advertising purposes.',
      pCanales: 'Channels. Orders arrive by WhatsApp or email according to the option you choose in the form. Payment receipts are shared by you directly in the conversation.',
      pMedicion: 'Web measurement. We may use Google Analytics to understand visits and improve the website, with pseudonymized data (no names or contacts).',
      pDerechos: 'Your rights. In accordance with Law 1581 of 2012 (habeas data in Colombia), you may know, update or delete your personal data by writing to {email}.',
      pNoActivado: 'Service not yet activated: if we have not yet activated your service, the refund is 100% of the payment.',
      pActivado: 'Service already activated: the unused time is refunded. Time already used during the contracted period is not refundable.',
      pDominiosRegistrados: 'Domains already registered: not refundable, because the cost to the registrar cannot be recovered once the name is registered.',
      pEjecutados: 'Services already executed: installations and configurations already performed are not refundable, except for proven fault on our part that we cannot correct.',
      pComoPedirlo: 'How to request it. Write to us on WhatsApp or by email with your order number (KLD-XXXX). The refund is made by the same payment method, within a maximum of 5 business days from approval.'
    },

    // ---------- admin.html ----------
    admin: {
      titulo: 'Orders — Kloud.co Admin',
      h1: 'Kloud.co — Orders',
      sub: 'Private panel. Enter your ADMIN_TOKEN (the same you set in Render/Atlas) to view orders saved in MongoDB.',
      placeholderToken: 'ADMIN_TOKEN',
      btnCargar: 'View orders',
      aviso: 'Open this page from your deployed backend URL (e.g. https://kloud-backend.onrender.com/admin.html). If you open it from GitHub Pages, there will be no server to respond.',
      cargando: 'Loading orders…',
      sinPedidos: 'Token accepted. No orders saved yet.',
      pedidosEncontrados: '{n} order(s) found.',
      fecha: 'Date:',
      cliente: 'Customer:',
      servicios: 'Service(s):',
      total: 'Total:',
      errorToken: 'Enter your ADMIN_TOKEN to continue.',
      errorCargar: 'Orders could not be loaded ({msg}). Verify that the ADMIN_TOKEN is correct and that you are on the deployed backend URL, not GitHub Pages.',
      notas: 'Notes:'
    },

    // ---------- drive.html ----------
    drive: {
      titulo: 'Kloud Drive — Cloud Storage',
      buscar: 'Search in your drive...',
      respaldoActivo: 'Backup active',
      subirArchivo: 'Upload file',
      miUnidad: 'My Drive',
      respaldos: 'Backups',
      papelera: 'Trash',
      almacenamiento: 'Storage',
      archivoSingular: '{n} file',
      archivoPlural: '{n} files',
      usadosDe: 'used of {cap}',
      vacio: 'No files yet. Click <strong>+ Upload file</strong> to back them up.',
      eliminar: 'Delete'
    },

    // ---------- Panels ----------
    panel: {
      resumen: 'Summary',
      datos: 'Access data',
      archivos: 'Files',
      correos: 'Corporate emails',
      ssl: 'SSL / HTTPS',
      hostingActivo: 'Your hosting is active!',
      orden: 'Order {ordenId} · Plan {planNombre}',
      precioRenovacion: 'Price {price} · Renews on {date}',
      btnVerSitio: 'View my site',
      btnVerificarHttps: 'Verify HTTPS',
      datosAcceso: 'Your hosting access data already created',
      planContratado: 'Plan contracted',
      numOrden: 'Order',
      panelControl: 'Control panel',
      usuario: 'User',
      contrasena: 'Password',
      ftp: 'FTP / SSH',
      dominioPrincipal: 'Main domain',
      dominiosIncluidos: 'Included domains',
      sslActivo: 'SSL certificate',
      renovacion: 'Renewal',
      recursos: 'Resources of your plan',
      almacenamiento: 'SSD NVMe storage',
      correosCorporativos: 'Corporate emails',
      dominios: 'Domains',
      herramientas: 'Your hosting tools',
      adminArchivos: 'File manager',
      basesDatos: 'Databases',
      dominiosDNS: 'Domains and DNS',
      certificadoSSL: 'SSL certificate',
      copiasSeguridad: 'Backups',
      soporte: 'Kloud.co Support',
      btnCrearCorreo: 'Create email (demo)',
      phCorreo: 'ex: contact, sales, info...',
      correosTitulo: 'Corporate emails — {limit}',
      dominioResumen: '{domain}',
      dominioDetalle: 'Order {ordenId} · Plan {planName} ({note}) · Registered',
      dominioVencimiento: 'Expires on {date} · Price {price}',
      zonaDNS: 'DNS zone of your domain',
      tipo: 'Type',
      nombre: 'Name',
      valor: 'Value',
      ttl: 'TTL',
      dnsNota: 'DNS management is included at no cost. These records already point your domain to your Kloud.co hosting.',
      propagacion: 'Propagation around the world',
      propagacionDesc: 'When you register a domain, it may take a few hours to be visible worldwide. Check it:',
      btnComprobar: 'Check now (demo)',
      renovacionAuto: 'Automatic renewal',
      renovacionAutoDesc: 'Renews {price} before it expires, so you do not lose your domain.',
      privacidadWhois: 'WHOIS privacy protection',
      privacidadWhoisDesc: 'Hides your personal data in the public domain registry.',
      recordatorioCorreo: 'Email reminder',
      recordatorioCorreoDesc: 'Advance notice before the renewal date.',
      estadoProteccion: 'Protection status',
      proteccionActiva: 'Active, no threats',
      licencia: 'License',
      activado: 'Activated',
      vence: 'Expires',
      sitioProtegido: 'Protected site',
      cifrado: 'Encryption',
      dispositivos: 'Devices',
      ultimaActualizacion: 'Last update',
      analisisEquipo: 'Device analysis',
      analisisDesc: 'Simulated analysis: scans files, processes and connections for viruses, ransomware and malware (demo: antivirus engine and protection in development).',
      btnEjecutarAnalisis: 'Run quick scan',
      modulos: 'Protection modules',
      dispositivosTitulo: 'Your devices',
      btnRenovar: 'Renew',
      btnHttps: 'Verify HTTPS',
      conexion: 'Connection',
      emisor: 'Issuer',
      renovacionSSL: 'Renewal',
      sslNota: 'With the certificate installed, your visitors see the padlock and not the "site not secure" warning.',
      demo: 'DEMO · SIMULATION',
      activo: 'Active',
      registrado: 'Registered',
      protegido: 'Protected',
      mensajeDemoPrefijo: '✓',
      msgHostingActivo: '{sitio} is already online with this hosting (demo page).',
      msgHttps: 'HTTPS active: valid padlock on {sitio}, automatic renewal.',
      msgDNS: 'DNS propagated correctly: {dominio} now resolves to 190.85.12.40 worldwide.',
      msgRenovacion: '{plan} expires on {date}: we will notify you before renewal (demo).',
      msgModulo: 'Module {name} {state} (demo).',
      msgCorreo: 'Email {correo} created (demo).',
      msgLimiteCorreos: 'Your plan {plan} allows {limit} emails: you already reached the limit (demo).',
      msgSoloNombre: 'Write only the email name (ex: sales).',
      msgSitioConectado: '{dominio} is already connected to your hosting (A record → 190.85.12.40). In production this would open your hosting panel.',
      msgRenovacionAuto: 'Automatic renewal activated: your domain will not expire by mistake.',
      msgRenovacionAutoDesact: 'Automatic renewal deactivated: we will notify you before it expires.',
      msgWhois: 'WHOIS privacy activated: your data remains hidden.',
      msgWhoisDesact: 'WHOIS privacy deactivated (demo).',
      msgAviso: 'Email reminder activated.',
      msgAvisoDesact: 'Email reminder deactivated (demo).',
      msgAnalisisCurso: 'Quick scan in progress (demo)…',
      msgAnalisisCompletado: 'Quick scan completed: clean system, 0 threats (demo).',
      scanCompletado: 'Scan completed.',
      scanResultado: 'Clean system · 0 threats found. Files reviewed and modules active. This is a simulation without real scanning.',
      paso1: 'Analyzing files and programs…',
      paso2: 'Checking processes in memory…',
      paso3: 'Checking connections and downloads…',
      paso4: 'Simulating ransomware and phishing search…',
      respaldoTexto: 'Your site is backed up according to your plan (demo).'
    },

    // ---------- extension-vpn ----------
    vpn: {
      titulo: 'Kloud.co VPN',
      desconectado: 'Disconnected',
      conectado: 'Connected',
      conexionSinCifrar: 'Unencrypted connection · Activate the VPN',
      servidor: 'Server',
      claveLicencia: 'License key',
      phClave: 'Ex: KLD-VPN-GSZ62C',
      killSwitch: 'Automatic Kill Switch',
      bloqueoRastreadores: 'Tracker blocking',
      ipProtegida: 'Protected IP: 10.8.0.2 · {server}',
      tooltip: 'Write to us'
    },

    // ---------- server API ----------
    server: {
      tokenInvalido: 'Invalid or unset administrator token.',
      camposObligatorios: 'Name, contact and at least one service are required.',
      accesoDenegado: 'Access denied',
      archivoNoEncontrado: 'File not found'
    },

    // ---------- Legal / Terms ----------
    legal: {
      titulo: 'Terms, privacy and refunds — Kloud.co',
      intro: 'Last updated: December 15, 2026. Kloud.co is a Colombian digital services brand: hosting, domains, VPN, cloud storage and security (SSL and antivirus). By ordering a service you accept these conditions.',
      terminos: {
        titulo: '1. Terms of service',
        precios: { strong: 'Prices and periods.', desc: 'Prices are shown in Colombian pesos (COP) and their equivalent in US dollars (USD) as reference (~$3,500 COP per USD). Each service indicates its period: per month or per year.' },
        pagos: { strong: 'Payments.', desc: 'We accept payments by Nequi and Bancolombia (COP), as well as international methods such as PayPal, Visa/Mastercard international card and USD transfer (Wise or Payoneer), processed in USD through secure external platforms. The website does not store credit card numbers or payment credentials. Your service activates once we confirm payment; our goal is to activate it the same day, in less than 2 hours during business hours.' },
        entrega: { strong: 'Delivery.', desc: 'All services are digital: we send accesses, configuration data and, when applicable, the link to your panel via WhatsApp or email. For services with support (installation and initial setup) we guide you step by step until it works.' },
        renovaciones: { strong: 'Renewals.', desc: 'Each service covers the paid period. We will notify you before expiration so you can renew; if you do not renew, the service is suspended when the period expires, without surprise automatic charges.' },
        usoaceptable: { strong: 'Acceptable use.', desc: 'We do not provide services for illegal activities, spam, fraud or content that infringes third-party rights. If we detect such use we may suspend the service without refund.' },
        dominios: { strong: 'Domains.', desc: 'Domain registration depends on the registrar and name availability. Basic DNS management and assisted setup are included according to the contracted plan.' },
        soporte: { strong: 'Support.', desc: 'We serve via WhatsApp and email, in Spanish, during the hours published on the website.' }
      },
      privacidad: {
        titulo: '2. Privacy policy',
        datos: { strong: 'Data we collect.', desc: 'Only what is necessary to process your order: name, WhatsApp or contact email, service requested, payment method chosen and notes you send in the form. The website does not store credit card numbers or payment credentials; payments are processed through secure external platforms.' },
        usos: { strong: 'How we use it.', desc: 'To process your order, confirm payments, activate and support your services, and send renewal notices. We do not sell or transfer your data to third parties for advertising purposes.' },
        canales: { strong: 'Channels.', desc: 'Orders arrive via WhatsApp or email according to the option you choose in the form. You share payment receipts directly in the conversation.' },
        medicion: { strong: 'Web analytics.', desc: 'We may use Google Analytics to understand visits and improve the website, with pseudonymous data (no names or contacts).' },
        derechos: { strong: 'Your rights.', desc: 'In accordance with Law 1581 of 2012 (habeas data in Colombia), you may know, update or delete your personal data by writing to juanjose.correa.villany@gmail.com.' }
      },
      reembolsos: {
        titulo: '3. Refunds',
        noactivado: { strong: 'Service not yet activated:', desc: 'if we have not yet activated your service, the refund is 100% of the payment.' },
        activado: { strong: 'Service already activated:', desc: 'refunds the time not enjoyed. Time already used of the contracted period is not refundable.' },
        dominios: { strong: 'Domains already registered:', desc: 'are not refundable, because the cost to the registrar cannot be recovered once the name is registered.' },
        ejecutados: { strong: 'Services already performed:', desc: 'installations and configurations already performed are not refundable, except for provable failure on our part that we cannot correct.' },
        como: { strong: 'How to request it.', desc: 'Write to us via WhatsApp or email with your order number (KLD-XXXX). The refund is made by the same payment method, within a maximum of 5 business days from approval.' }
      }
    }
  }
};

let currentLang = IDIOMA_DEFECTO;

function t(path, params) {
  // Resolución directa para claves tipo catalogoServicios['Nombre'].campo
  if (typeof path === 'string' && path.startsWith("catalogoServicios['")) {
    const resolved = resolveCatalogoKey(path);
    if (resolved !== null) {
      let texto = resolved;
      if (params && typeof params === 'object') {
        texto = texto.replace(/\{(\w+)\}/g, (m, clave) => (clave in params ? String(params[clave]) : m));
      }
      return texto;
    }
  }
  // Normaliza: catalogoServicios['Hosting Básico'].specs[0] → catalogoServicios.Hosting Básico.specs.0
  let normalized = String(path)
    .replace(/['"]\]\s*(?=[\.\[])/g, '.')
    .replace(/\[['"]/g, '.')
    .replace(/['"]\]/g, '')
    .replace(/\]\s*\.\s*\[/g, '.')
    .replace(/\]\s*\./g, '.')
    .replace(/\.\s*\[/g, '.')
    .replace(/\[/g, '.')
    .replace(/\]/g, '');

  const tokens = normalized.split('.').filter(Boolean);

  let nodo = dict[currentLang];
  for (const p of tokens) {
    if (!nodo || typeof nodo !== 'object' || !(p in nodo)) {
      return path;
    }
    nodo = nodo[p];
  }
  let texto = typeof nodo === 'string' ? nodo : String(nodo);
  if (params && typeof params === 'object') {
    texto = texto.replace(/\{(\w+)\}/g, (m, clave) => (clave in params ? String(params[clave]) : m));
  }
  return texto;
}

function getLang() {
  return currentLang;
}

function setLang(lang) {
  if (!IDIOMAS.includes(lang)) return;
  currentLang = lang;
  try { localStorage.setItem(I18N_STORAGE_KEY, lang); localStorage.setItem('kloud_lang', lang); } catch {}
  document.documentElement.lang = lang === 'es' ? 'es-CO' : 'en-US';
  const metaLocale = document.querySelector('meta[property="og:locale"]');
  if (metaLocale) metaLocale.setAttribute('content', lang === 'es' ? 'es_CO' : 'en_US');
  render();
}

window.applyLanguage = function(lang) {
  if (lang) setLang(lang); else render();
};

function initI18n() {
  let guardado = null;
  try { guardado = localStorage.getItem(I18N_STORAGE_KEY); } catch {}
  if (guardado && IDIOMAS.includes(guardado)) {
    currentLang = guardado;
  }
  document.documentElement.lang = currentLang === 'es' ? 'es-CO' : 'en-US';
  const metaLocale = document.querySelector('meta[property="og:locale"]');
  if (metaLocale) metaLocale.setAttribute('content', currentLang === 'es' ? 'es_CO' : 'en_US');
  render();
}

function resolveCatalogoKey(key) {
  if (!key.startsWith("catalogoServicios['")) return null;

  const start = key.indexOf("['") + 2;
  const end = key.indexOf("']", start);
  if (end === -1) return null;
  const serviceName = key.substring(start, end);

  const rest = key.substring(end + 2);
  if (!rest.startsWith('.')) return null;
  const field = rest.substring(1);

  const langDict = dict[currentLang];
  if (!langDict?.catalogoServicios?.[serviceName]) return null;

  const service = langDict.catalogoServicios[serviceName];
  if (field === 'desc') return service.desc;
  if (field === 'badge') return service.badge;
  if (field.startsWith('specs[') && field.endsWith(']')) {
    const idx = parseInt(field.substring(6, field.length - 1), 10);
    return service.specs?.[idx] ?? null;
  }
  return service[field] || null;
}

function render() {
  console.debug('[i18n] render() called, currentLang:', currentLang);
  // Static elements marked with data-i18n="key"
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    console.debug('[i18n] processing data-i18n:', key);
    // Resolución directa para catalogoServicios (evita parser complejo)
    if (key.startsWith('catalogoServicios')) {
      const val = resolveCatalogoKey(key);
      if (val !== null) {
        console.debug('[i18n] resolved:', key, '->', val.substring(0, 50));
        el.innerHTML = val;
        return;
      }
      // Si no se resuelve, dejar el texto original del HTML intacto (no llamar a t(key))
      console.debug('[i18n] resolveCatalogoKey returned null for:', key, '- keeping original HTML');
      return;
    }
    el.innerHTML = t(key);
  });

  // Placeholders marked with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key.startsWith('catalogoServicios')) {
      const val = resolveCatalogoKey(key);
      if (val !== null) {
        el.placeholder = val;
        return;
      }
      return;
    }
    el.placeholder = t(key);
  });

  // Labels marked with data-i18n-label
  document.querySelectorAll('[data-i18n-label]').forEach(el => {
    const key = el.getAttribute('data-i18n-label');
    if (key.startsWith('catalogoServicios')) {
      const val = resolveCatalogoKey(key);
      if (val !== null) {
        el.textContent = val;
        return;
      }
      return;
    }
    el.textContent = t(key);
  });

  // Titles
  const titleKey = document.querySelector('[data-i18n-title]');
  if (titleKey) {
    document.title = t(titleKey.getAttribute('data-i18n-title'));
  }

  // Language switcher buttons (aria-pressed / text)
  document.querySelectorAll('[data-lang]').forEach(btn => {
    const active = btn.dataset.lang === currentLang;
    btn.setAttribute('aria-pressed', String(active));
    if (active) btn.classList.add('idioma-activo');
    else btn.classList.remove('idioma-activo');
  });

  // Currency / date formatting helpers exposed globally
  window.__kloud_t = t;
  window.__kloud_lang = currentLang;
}

// Locale-aware currency formatting
function formatearMoneda(valor, monedaPrincipal) {
  const locale = currentLang === 'es' ? 'es-CO' : 'en-US';
  const options = { style: 'currency', currency: monedaPrincipal === 'usd' ? 'USD' : 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 };
  const formatted = new Intl.NumberFormat(locale, options).format(Number(valor));
  const periodo = currentLang === 'es' ? (window.__kloud_periodo || '') : (window.__kloud_periodo || '');
  return formatted;
}

// Locale-aware date formatting
function formatearFecha(fecha, opts = {}) {
  const locale = currentLang === 'es' ? 'es-CO' : 'en-US';
  return new Date(fecha).toLocaleDateString(locale, opts);
}

window.KloudI18n = { t, getLang, setLang, initI18n, render, applyLanguage: window.applyLanguage, formatearMoneda, formatearFecha, dict, get currentLang() { return currentLang; } };

