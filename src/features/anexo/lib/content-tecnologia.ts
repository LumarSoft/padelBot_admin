import type { Section } from "./types.ts";

/** Point 10 and annexes A to G: the technology plan. Figures and pages: delivered document, v9. */

export const TECNOLOGIA: Section = {
  id: "tecnologia",
  title: "10 · Tecnología",
  note: "Punto 10 y anexos A a G · págs. 113 a 254",
  concepts: [
    {
      id: "proceso-iconix",
      title: "Proceso iterativo, incremental e ICONIX",
      source: "Sommerville (2016); Rosenberg y Stephens (2007); Larman (2003)",
      ref: "Punto 10.5 · pág. 130",
      what: "**Iterativo:** se vuelve sobre lo hecho para mejorarlo. **Incremental:** cada vuelta entrega una parte que funciona. **ICONIX** es el recorrido utilizado: requerimiento → caso de uso → dominio → secuencia → clases → código y prueba. Es liviano y va del caso de uso al código sin documentar de más.",
      so: "El **CORE** es el requerimiento que concentra el valor y el riesgo de la iteración. Es el que se desarrolla completo: caso de uso, estados, secuencia, clases, código y pruebas.",
      table: {
        head: ["Iteración", "Qué resuelve", "Requerimiento CORE"],
        rows: [
          ["1", "Reserva de turno y cobro de la seña", "RF-01: reserva con cobro y conciliación automática"],
          ["2", "Turno fijo y recuperación de turnos liberados", "RF-07 (turno fijo) y RF-08 (lista de espera y reoferta)"],
        ],
      },
      questions: [
        { q: "¿Por qué no está el diagrama de robustez?", a: "Porque la consigna lo da como opcional. Los diagramas de secuencia ya muestran frontera, control y entidad." },
      ],
    },
    {
      id: "requerimientos",
      title: "Requerimientos",
      ref: "Puntos 10.2 y 10.4.1 · págs. 121 y 127",
      what: "Lo que el sistema tiene que hacer y con qué cualidades, escrito de modo que se pueda comprobar.",
      table: {
        head: ["Tipo", "Qué es", "Ejemplo"],
        rows: [
          ["**Funcional (RF)**", "Algo que el sistema hace", "Reservar un turno"],
          ["**No funcional (RNF)**", "Una cualidad del sistema", "Responder en menos de 8 segundos"],
          ["**Regla de negocio (RB)**", "Una condición del club, exista o no el software", "Hay 30 minutos para pagar la seña"],
          ["**Historia de usuario**", "El requerimiento desde quien lo pide", "Como… quiero… para…"],
          ["**Criterio de aceptación**", "Cómo se comprueba que está cumplido", "CA-10: los reportes y la configuración de cobros son solo del Dueño"],
        ],
      },
    },
    {
      id: "casos-de-uso",
      title: "Casos de uso",
      ref: "Punto 10.6 · figura 49 · pág. 142",
      figure: 49,
      what: "Muestra **quién** usa el sistema y **para qué**. No muestra el orden ni cómo está construido.",
      read: "La figura humana es un **actor**: alguien o algo externo. El óvalo es un caso de uso. El rectángulo es el límite del sistema. **«include»:** ocurre siempre. **«extend»:** ocurre a veces. La flecha con triángulo es herencia.",
      here: "CU-02 (reservar con seña) **incluye** CU-01 (consultar disponibilidad): no se reserva sin consultar. CU-08 (reactivar una reserva expirada) **extiende** CU-03 (conciliar): solo si el pago se hizo en término pero se detectó tarde. El Dueño hereda lo que hace el Encargado.",
      questions: [
        { q: "¿Por qué MercadoPago es un actor?", a: "Porque está fuera del sistema y participa: entrega los movimientos de la cuenta." },
      ],
    },
    {
      id: "estados-de-la-reserva",
      title: "Diagrama de estados de la reserva",
      ref: "Punto 10.6.2 A · figura 43 · pág. 135",
      figure: 43,
      what: "La vida de **un** objeto: en qué estados puede estar y qué lo hace pasar de uno a otro.",
      read: "Círculo lleno, inicio; círculo con borde, fin; cajas, estados; flechas, transiciones. Entre corchetes va la **guarda**: la condición para que la transición ocurra.",
      here: "**PENDING_PAYMENT** (el turno está tomado y espera la seña, 30 minutos), **CONFIRMED** y **CANCELLED**. Una reserva cancelada por vencimiento puede reactivarse si el pago se hizo en término y la banda sigue libre.",
      questions: [
        { q: "¿Confirmada significa cobrada?", a: "No siempre. También se confirma por revisión manual, por crédito a favor, porque el club no pide seña o porque la carga el mostrador. El registro distingue cada caso." },
      ],
    },
    {
      id: "modelo-de-dominio",
      title: "Modelo de dominio",
      ref: "Punto 10.6.3 · figuras 61 y 62 · págs. 176 a 182",
      figure: 61,
      what: "Los conceptos del problema y cómo se relacionan. El **conceptual** (figura 61) usa las palabras del negocio: Predio, Cancha, Turno. El **actualizado** (figura 62) ya tiene atributos, tipos y operaciones: 23 entidades.",
      read: "En cada extremo va la **multiplicidad**: 1, 0..1, 0..*, 1..*. **Rombo lleno, composición:** la parte no existe sin el todo. **Rombo vacío, agregación:** la parte sobrevive. **Línea simple, asociación:** se conocen y son independientes.",
      here: "Composición: la cancha en su predio, el mensaje en su conversación, el comprobante en su reserva. Agregación: la serie semanal y sus reservas, porque si se borra la serie, las reservas quedan. Muchos a muchos: solo Reserva–Producto, y se resuelve con **Consumo**, que guarda cantidad y precio.",
      questions: [
        { q: "¿Un turno puede tener muchas reservas?", a: "En la historia, sí: una cancelada y otra nueva. Activa, a lo sumo una. Por eso dice 0..* con la restricción «≤ 1 activa»." },
        { q: "¿El patrón Composite está implementado?", a: "No: es diseño propuesto para permisos configurables. El código usa dos roles fijos, Dueño (rol OWNER) y Encargado (rol STAFF)." },
        { q: "¿Por qué un club tiene 1..* usuarios pero 0..* canchas?", a: "Porque el alta crea al usuario dueño en el momento, y las canchas se cargan después." },
      ],
    },
    {
      id: "diagrama-de-secuencia",
      title: "Diagrama de secuencia",
      ref: "Punto 10.6.2 A · figuras 51 y 52 · págs. 149 y 150",
      figure: 52,
      what: "Cómo colaboran los objetos **en el tiempo** para resolver un caso de uso.",
      read: "El tiempo va de arriba hacia abajo. Cada columna es un participante. Flecha de punta llena: llamada que espera respuesta. Punteada: la respuesta. De punta abierta: aviso que no espera. Recuadros: **alt** (una opción u otra), **opt** (puede ocurrir o no) y **loop** (se repite).",
      here: "La figura 52 muestra la conciliación: cada 20 segundos se consulta MercadoPago por cada club, se revisa cada movimiento, se descarta el ya utilizado, se busca la reserva y se confirma solo si sigue pendiente. Después se avisa al panel, a la aplicación y al jugador.",
      questions: [
        { q: "¿Qué significan «boundary», «control» y «service»?", a: "La capa de cada participante: «boundary» es la frontera con el usuario, «control» coordina y «service» contiene la regla de negocio." },
      ],
    },
    {
      id: "clases-y-base-de-datos",
      title: "Clases, base de datos y doble reserva",
      ref: "Puntos 10.6.3.3 y 10.6.4 · figuras 63 y 64 · págs. 182 a 186",
      what: "El **diagrama de clases** muestra cómo está armado el código: «+» es público y «−», privado. El **DER** muestra cómo se guardan los datos: la **PK** identifica la fila, la **FK** apunta a otra tabla y la restricción **única** impide repetidos. La «pata de gallo» marca el lado muchos.",
      here: "El documento muestra 23 de las 42 tablas: las del alcance del trabajo.",
      so: "**La doble reserva la decide la base de datos**, con dos controles: una clave única sobre cancha y hora de inicio, y una **escritura condicional**, «ocupar este turno solo si sigue libre». Si dos pedidos llegan juntos, uno gana y al otro se le ofrece otro horario.",
      questions: [
        { q: "¿Qué es una transacción?", a: "Varias escrituras que se hacen todas o ninguna. Tomar el turno, descontar el crédito y crear la reserva van juntas." },
      ],
    },
    {
      id: "arquitectura",
      title: "Arquitectura",
      ref: "Punto 10.6.2 A y Anexo A · figura 50 · págs. 148 y 207",
      figure: 50,
      what: "**Cliente–servidor en capas:** los clientes piden, el servidor resuelve y, dentro del servidor, cada capa tiene una sola responsabilidad.",
      read: "Arriba, los clientes: WhatsApp, panel y aplicación. En el medio, la API con sus cuatro capas: **presentación, aplicación, eventos e integraciones, y persistencia**. A la derecha, los servicios externos.",
      here: "Todas las reglas están en la API: el asistente de WhatsApp, el panel y la aplicación comparten una sola agenda. Es **multi-inquilino**: una base para todos los clubes, y cada consulta se filtra por el club de la sesión.",
      so: "Limitación declarada: hoy corre en una única instancia. Para tener varias hay que sacar los eventos del proceso y coordinar las tareas programadas.",
      questions: [
        { q: "¿Por qué no microservicios?", a: "Porque hay una sola persona y poca carga. Separar en servicios sumaría complejidad sin beneficio." },
        { q: "¿Cómo se actualiza el panel sin recargar?", a: "Con SSE: una conexión de una sola vía por la que el servidor le avisa al panel." },
      ],
    },
    {
      id: "patrones-de-diseno",
      title: "Patrones de diseño",
      ref: "Anexo A.4 · tabla 83 · pág. 208",
      what: "Un **patrón** es una solución conocida a un problema que se repite.",
      table: {
        head: ["Patrón", "Qué resuelve", "Dónde está"],
        rows: [
          ["**Inyección de dependencias**", "Cada clase recibe lo que necesita en lugar de crearlo; se puede reemplazar en las pruebas", "Todos los servicios de NestJS"],
          ["**Observer**", "Uno avisa y varios escuchan, sin conocerse", "Se libera un turno y reaccionan la lista de espera y el panel"],
          ["**Strategy**", "Cambiar el «cómo» sin tocar el resto", "La validación del token de sesión"],
          ["**Escritura condicional**", "Que dos procesos no hagan lo mismo a la vez", "Confirmar solo si la reserva sigue pendiente"],
          ["**Receptor idempotente**", "Que un mensaje repetido no tenga efecto dos veces", "WhatsApp reintenta; una transferencia se usa una sola vez"],
          ["**Gateway**", "Encerrar a un proveedor detrás de una clase propia", "MercadoPago, WhatsApp y la IA"],
        ],
      },
    },
    {
      id: "validacion-de-la-sena",
      title: "Cómo se valida la seña",
      ref: "Punto 10.3.4 · págs. 125 y 126 · punto 10.6.2 A · págs. 146 a 151",
      what: "Es el corazón de la primera iteración. El sistema responde cuatro preguntas, siempre en el mismo orden, y **solo confirma cuando el dinero está en la cuenta del club**.",
      so: "El comprobante nunca confirma por sí solo: sirve para encontrar la transferencia. Si en la cuenta no hay dinero, no hay reserva.",
      table: {
        head: ["Paso", "Pregunta", "Cómo se resuelve"],
        rows: [
          ["1", "**¿Llegó el dinero?**", "Dos vías. Si MercadoPago avisa, el aviso entra por el **webhook** firmado. Las transferencias comunes no se avisan: el sistema **consulta la cuenta del club cada 20 segundos**."],
          ["2", "**¿De quién es?**", "Se compara el **DNI** de quien pagó con el de la reserva. También sirve si esa cuenta ya pagó antes desde el mismo teléfono."],
          ["3", "**¿Pagó otra persona?**", "La **IA lee la foto del comprobante** y extrae el número de operación y el DNI. Con eso se busca el movimiento real en MercadoPago."],
          ["4", "**¿Queda la duda?**", "No se confirma. La reserva pasa a **revisión manual**."],
        ],
      },
      questions: [
        { q: "¿Se puede enviar un comprobante falso?", a: "Se puede, y no tiene efecto: la foto nunca confirma sola. Sirve para encontrar la transferencia; si en la cuenta no hay dinero, no hay reserva." },
        { q: "¿Qué es un webhook?", a: "Un aviso que el otro sistema envía apenas ocurre algo. La consulta periódica es lo contrario: es el sistema propio el que pregunta." },
        { q: "¿Qué es HMAC?", a: "Una firma hecha con una clave secreta compartida. Permite comprobar que el aviso es auténtico y que nadie lo modificó." },
      ],
    },
    {
      id: "seguridad",
      title: "Seguridad",
      ref: "Anexo B · págs. 212 a 218",
      what: "Seis mecanismos, cada uno con una función distinta.",
      table: {
        head: ["Concepto", "Qué es"],
        rows: [
          ["**Autenticación**", "Quién es el usuario. Correo y contraseña; el sistema entrega un token **JWT** firmado que vence."],
          ["**Autorización**", "Qué puede hacer. Se controla por rol (**RBAC**): Dueño (rol OWNER) y Encargado (rol STAFF)."],
          ["**bcrypt**", "La contraseña no se guarda: se guarda un resumen que no se puede revertir, con coste 10."],
          ["**AES-256-GCM**", "Cifrado de las credenciales de MercadoPago guardadas. Se puede descifrar, con la clave."],
          ["**TLS**", "Cifra lo que viaja entre el navegador y el servidor."],
          ["**Aislamiento**", "El club sale siempre de la sesión, nunca de un dato que envía el usuario."],
        ],
      },
      questions: [
        { q: "¿Por qué la contraseña se resume y el token de MercadoPago se cifra?", a: "La contraseña solo hay que compararla. El token hay que volver a usarlo, así que tiene que poder recuperarse." },
        { q: "¿Qué puede hacer el Dueño que no puede el Encargado?", a: "Configurar cobros y seña, conectar MercadoPago, administrar el personal, ver reportes y auditoría, y hacer el ajuste masivo de precios." },
      ],
    },
    {
      id: "pruebas",
      title: "Pruebas",
      source: "Pressman y Maxim (2021)",
      ref: "Anexo C · figura 68 · págs. 219 a 227",
      figure: 68,
      what: "**Caja blanca:** se mira el código y se prueba cada camino. **Caja negra:** se miran solo entradas y salidas. **Regresión:** volver a probar lo anterior después de un cambio.",
      read: "Es un **grafo de flujo**: los nodos son pasos y las aristas, caminos. La **complejidad ciclomática** cuenta los caminos independientes: **V(G) = aristas − nodos + 2** = 22 − 16 + 2 = **8**. También es decisiones más uno: 7 + 1 = 8.",
      here: "Son ocho rutas y todas se ejecutan. En caja negra se usan **partición equivalente** (un caso por cada grupo de entradas que se comportan igual) y **valores límite** (justo en el borde: un milisegundo antes y uno después del vencimiento).",
      so: "42 casos diseñados y 633 pruebas automáticas en 81 suites, todas sin fallas. Cobertura: 52,6 % de sentencias y 43,2 % de ramas.",
      questions: [
        { q: "¿Se encontraron errores?", a: "Dos, en el circuito de la seña. D-01: una seña de valor cero dejaba la reserva imposible de confirmar. D-02: al reactivar una reserva vencida no se volvía a descontar el crédito. Los dos están corregidos y tienen prueba de regresión." },
        { q: "¿52,6 % de cobertura no es bajo?", a: "Es el promedio de todo el servidor. El esfuerzo se concentra donde está el riesgo, que es el dinero y la exclusividad del turno; ahí se recorren todas las rutas." },
        { q: "¿Se probó con dinero real?", a: "Sí: la prueba de validación del 14 de diciembre de 2026 usó una transferencia real, confirmada por la conciliación automática." },
      ],
    },
    {
      id: "estimacion-y-metricas",
      title: "Estimación y métricas",
      source: "PMI (2021); Karner (1993)",
      ref: "Punto 10.1.2.1 · pág. 116 · Anexo G · págs. 248 a 254",
      what: "**Tres puntos:** para cada tarea se estima un valor optimista, uno probable y uno pesimista, y se calcula **(O + 4M + P) ÷ 6**. **Puntos de casos de uso (UCP):** miden el **tamaño** de lo que hace el sistema.",
      here: "Tres puntos: **562 horas**; con 15 % de contingencia son ARS 15.511.200 más USD 276. UCP: actores (UAW 12) + casos de uso (UUCW 110) = 122 puntos sin ajustar; por el factor técnico (1,03) y el de entorno (0,92) dan **115,61 UCP**. A 20 horas por punto, 2.312 horas.",
      so: "La línea base son las 562 horas. Las 2.312 usan un factor de 1993 sin calibrar: no descuenta los servicios ya resueltos. Faltó registrar las horas reales para comprobar la estimación, y el documento lo declara.",
      questions: [
        { q: "¿Por qué en finanzas son 900 horas?", a: "Porque ahí se valúa el producto entero, con funciones que están fuera de las dos iteraciones. Las 562 cubren solo esos paquetes." },
        { q: "¿Por qué UCP y no puntos de función?", a: "Porque los casos de uso ya estaban escritos." },
      ],
    },
    {
      id: "auditoria-y-estandares",
      title: "Auditoría, estándares web y adaptabilidad",
      ref: "Punto 10.4.2 · pág. 128 · Anexo F · págs. 241 a 247",
      what: "Tres exigencias de la asignatura que el producto cumple y el documento mide.",
      table: {
        head: ["Concepto", "Qué es", "En e-Predios"],
        rows: [
          ["**Auditoría**", "Un registro de quién hizo qué, cuándo y desde dónde, con el valor anterior y el nuevo", "Registra reservas, turnos fijos, lista de espera y sesiones; se consulta dentro del panel"],
          ["**W3C**", "El organismo que define los estándares HTML y CSS", "Cinco páginas públicas pasan el validador sin errores"],
          ["**WCAG 2.2 AA**", "Pautas de accesibilidad, en tres niveles: A, AA y AAA", "Se verifican de forma automática los criterios de nivel A y AA"],
          ["**Interfaz adaptativa**", "Se acomoda al ancho de la pantalla", "Las combinaciones con incumplimiento bajan de 31 a 7, sobre 36"],
        ],
      },
      questions: [
        { q: "¿Qué son los RA?", a: "Los resultados de aprendizaje de la asignatura. RA1: lenguajes de marcas y W3C. RA2: interfaces adaptativas. RA3: TIR, VAN, ROI y payback. RA4: auditoría y métricas de esfuerzo. La tabla 125 (pág. 258) muestra dónde se cumple cada uno." },
      ],
    },
  ],
};
