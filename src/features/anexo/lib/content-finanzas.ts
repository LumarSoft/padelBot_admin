import type { Section } from "./types.ts";

/** Points 8 and 9 of the business plan (base scenario, 36 months). Delivered document, v9. */

export const FINANZAS: Section = {
  id: "finanzas",
  title: "8 y 9 · Finanzas y factibilidad",
  note: "Puntos 8 y 9 · págs. 96 a 111 · escenario base",
  concepts: [
    {
      id: "modelo-financiero",
      title: "El modelo financiero",
      ref: "Puntos 8.1 a 8.4 · págs. 96 a 99",
      what: "Un **flujo de fondos** proyectado a 36 meses: cuánto entra, cuánto sale y cuánto hay que poner al principio. Todo está en moneda constante: el abono se fija en dólares y se convierte a ARS 1.600.",
      table: {
        head: ["Pieza", "Qué es", "En e-Predios"],
        rows: [
          ["Ingresos", "Los abonos cobrados", "ARS 17.798.400 en 2027, 67.348.800 en 2028 y 135.864.000 en 2029"],
          ["MRR", "Ingreso mensual recurrente: lo que entra cada mes por suscripciones", "USD 8.892 al mes 36"],
          ["Costos fijos", "No cambian con la cantidad de clientes", "Retiro del titular, contador, marketing, nube y soporte"],
          ["Costos variables", "Crecen con cada cliente", "ARS 20.000 por complejo y por mes (mensajes e IA)"],
          ["Inversión inicial", "Lo que se pone en el mes 0", "ARS 26.300.000 = **USD 16.438**; USD 13.500 son 900 horas de desarrollo a USD 15"],
          ["Amortización", "Repartir el valor de un bien en su vida útil", "Línea recta: 36 meses el software, 24 el teléfono y 60 los gastos iniciales"],
          ["Capital de trabajo", "Dinero para operar hasta cobrar", "ARS 1.500.000; no se amortiza"],
        ],
      },
      questions: [
        { q: "El producto ya está desarrollado. ¿Por qué se cuenta como inversión?", a: "Porque, de lo contrario, el proyecto parecería gratuito y la TIR quedaría inflada. Se valúa a precio de mercado, como si hubiera que desarrollarlo de cero." },
        { q: "¿Por qué el software es un activo intangible?", a: "Porque no es un bien físico. Los intangibles son el 83,8 % de la inversión." },
        { q: "¿La amortización es dinero que sale?", a: "No. Es un costo contable: sirve para calcular Ganancias, pero no mueve la caja." },
      ],
    },
    {
      id: "punto-de-equilibrio",
      title: "Punto de equilibrio",
      ref: "Punto 8.9 · figura 38 · pág. 103",
      figure: 38,
      what: "La cantidad de clientes con la que no se gana ni se pierde. Se calcula como **costos fijos ÷ margen de contribución por cliente**. El margen de contribución es lo que deja cada cliente después de pagar sus costos variables.",
      read: "Dos líneas: ingresos y egresos por mes. Donde se cruzan está el equilibrio; la distancia entre ellas es el flujo neto. El salto de los egresos en junio de 2029 es la SAS: aparecen IVA y Ganancias.",
      here: "**Octubre de 2027, con 9 complejos:** 2.022.977 ÷ 242.438 = 8,3. El margen sale de un abono promedio de ARS 270.400 menos mensajería e IA, Ingresos Brutos y el impuesto a los débitos y créditos.",
      so: "La meta de 48 complejos queda muy por encima del equilibrio: hay margen para un desvío.",
      questions: [
        { q: "¿El equilibrio es siempre 9?", a: "No. Con el soporte sube a 15 y se mueve entre 13 y 16; con la SAS es 14, o 16 en los meses con aguinaldo. Para entonces ya hay 38 complejos." },
        { q: "¿Qué es el apalancamiento operativo?", a: "Tener muchos costos fijos y pocos variables. Hasta el equilibrio pesa; después, casi todo lo que deja cada cliente nuevo es ganancia." },
      ],
    },
    {
      id: "tasa-de-corte",
      title: "Tasa de corte",
      ref: "Punto 8.8 · pág. 102",
      what: "El rendimiento **mínimo** que se le exige al proyecto: lo que rendiría el dinero en otra inversión de riesgo parecido. Se arma sumando componentes.",
      table: {
        head: ["Componente", "Valor", "Qué representa"],
        rows: [
          ["Tasa libre de riesgo", "5,24 %", "Bono del Tesoro de Estados Unidos a 10 años"],
          ["Riesgo país", "5,95 %", "595 puntos básicos de la Argentina"],
          ["Prima de mercado × beta", "4,23 % × 1,28 = 5,4 %", "Lo que paga el riesgo de acciones, ajustado al sector del software"],
          ["**Subtotal**", "**16,6 %**", "Lo que sale de datos de mercado"],
          ["Prima propia", "13,4 puntos", "Etapa temprana, tamaño, iliquidez y dedicación del titular"],
          ["**Tasa de corte**", "**30 % anual**", "2,21 % mensual"],
        ],
      },
      questions: [
        { q: "¿Qué es beta?", a: "Cuánto se mueve un sector respecto del mercado. Con 1,28, el software se mueve un 28 % más que el promedio: más riesgo." },
        { q: "¿Los 13,4 puntos no son arbitrarios?", a: "Son una estimación propia y el documento lo declara. Por eso se prueba con otras tasas: al 20 % el VAN es USD 15.977; al 40 %, 5.483; y al 50 %, 1.865. Sigue siendo positivo." },
      ],
    },
    {
      id: "van-tir-roi-payback",
      title: "VAN, TIR, ROI y payback",
      ref: "Punto 8.9 · tabla 22 y figura 39 · págs. 103 y 104",
      figure: 39,
      what: "Cuatro maneras de mirar la misma inversión. El **VAN** y la **TIR** tienen en cuenta que el dinero de mañana vale menos que el de hoy; el **ROI** y el **payback** simple, no.",
      read: "El saldo acumulado mes a mes, simple y descontado. El punto más bajo es la **necesidad máxima de fondos**. Donde cada línea cruza el cero está el recupero.",
      so: "El proyecto se acepta: el VAN es positivo y la TIR supera la tasa de corte. La necesidad máxima de fondos es **USD 22.841**, en septiembre de 2027, y la cubre el titular sin deuda.",
      table: {
        head: ["Indicador", "Qué mide", "Resultado", "Se acepta si"],
        rows: [
          ["**VAN**", "Cuánto valor crea, en dinero de hoy, después de exigirle el 30 %", "**USD 10.063**", "Es mayor que cero"],
          ["**TIR**", "La tasa que deja el VAN en cero: lo que rinde el proyecto", "**56,2 % anual** (3,78 % mensual)", "Supera la tasa de corte"],
          ["**ROI**", "Cuánto se gana sobre lo invertido, sin mirar el tiempo", "209 % (34.382 ÷ 16.438)", "Complementa a los otros"],
          ["**Payback**", "Cuánto se tarda en recuperar la inversión", "2 años y 15 días", "Entra en el horizonte"],
          ["**Payback descontado**", "Lo mismo, con los flujos descontados", "2 años, 4 meses y 28 días", "Entra en el horizonte"],
          ["**VAN ÷ inversión**", "Valor creado por cada dólar invertido", "0,61", "Es positivo"],
        ],
      },
      questions: [
        { q: "¿Qué diferencia hay entre VAN y TIR?", a: "El VAN dice cuánto valor se crea; la TIR, qué rendimiento se obtiene. Si hay que elegir uno, el VAN: mide valor y no se confunde con el tamaño de la inversión." },
        { q: "¿Por qué no hay valor terminal?", a: "Por prudencia: no se cuenta lo que el negocio valdría después del mes 36. Eso subestima el resultado, porque la cartera sigue creciendo." },
        { q: "¿Por qué los flujos están en moneda constante?", a: "Para no mezclar inflación con resultado. El abono está en dólares y todo se convierte a ARS 1.600." },
      ],
    },
    {
      id: "escenarios-y-sensibilidad",
      title: "Escenarios, sensibilidad, contingencia y salida",
      ref: "Puntos 8.10 a 8.12 · figura 40 · págs. 105 a 107",
      figure: 40,
      what: "Los **escenarios** cambian varias variables a la vez. La **sensibilidad** cambia una sola, para ver cuál pesa más. La **contingencia** es qué se hace si el plan se complica; la **salida**, cuándo se termina.",
      read: "Cada barra es el VAN de un escenario: a la derecha del cero crea valor; a la izquierda, lo destruye. El tono claro marca los escenarios que aplican la regla de contingencia.",
      here: "En USD: optimista **21.748**; base **10.063**; moderado **−2.784**, que con la regla pasa a 3.349; severo **−13.186**, que con la regla queda en −6.926.",
      so: "**Lo más sensible es la velocidad de captación.** Tres meses de atraso dejan el VAN en USD 425; seis meses, en −7.922. Después viene el precio: bajarlo un 10 % lo deja en 3.866 y un 20 %, en −2.430. El costo de mensajes e IA pesa poco: un 50 % más lo deja en 7.602.",
      table: {
        head: ["Regla", "Cuándo se activa", "Qué se hace"],
        rows: [
          ["**Contingencia**", "Al mes 6, si la cartera está más de un 30 % por debajo del plan", "Desde el mes 7, el retiro baja un 30 % y el marketing, un 50 %"],
          ["**Salida**", "Al mes 18, si no se llega a la mitad de lo proyectado, o si se pierde la API de WhatsApp sin alternativa", "Se vende la cartera de clientes junto con el producto a un competidor local o a una empresa de software del rubro deportivo: el subsistema posible aliado"],
        ],
      },
      questions: [
        { q: "¿El proyecto es riesgoso?", a: "Sí, y el documento lo dice: sin corregir nada, no resiste un desvío moderado. Con la regla de contingencia, sí. Por eso las altas se controlan todos los meses." },
        { q: "En el escenario moderado el ROI es 92 %. ¿Por qué se rechaza?", a: "Porque el ROI no mira el tiempo. El dinero vuelve, pero rinde menos que el 30 % exigido: el VAN es negativo. Es el mejor ejemplo de por qué no alcanza con el ROI." },
      ],
    },
    {
      id: "impuestos",
      title: "Impuestos, en dos etapas",
      ref: "Puntos 8.5 y 8.6 · págs. 100 y 101",
      what: "El encuadre impositivo cambia con el tamaño del negocio, y con él cambian los egresos.",
      table: {
        head: ["Etapa", "Régimen", "Qué se paga"],
        rows: [
          ["Hasta mayo de 2029", "**Monotributo**", "Una cuota que reemplaza Ganancias e IVA. Se suman Ingresos Brutos (2,3 %), el derecho municipal (DReI) y el impuesto a los débitos y créditos."],
          ["Desde junio de 2029", "**SAS**", "IVA del 21 %, Ganancias del 25 % e Ingresos Brutos del 3,6 %."],
        ],
      },
      questions: [
        { q: "¿Por qué se pasa a SAS en junio de 2029?", a: "Porque se vende fuera de Santa Fe, en Córdoba y Paraná, y eso exige Convenio Multilateral. El otro disparador es llegar al 80 % del tope de la categoría K. Se toma lo que ocurra primero." },
      ],
    },
    {
      id: "factibilidades",
      title: "Las cuatro factibilidades",
      source: "Saporosi (2013)",
      ref: "Punto 9 · tabla 24 · págs. 108 a 111",
      what: "Saporosi pide tres criterios a un plan: **compatibilidad, factibilidad y coherencia**. Factible significa que no plantea cosas irrealizables. Se evalúa en cuatro planos.",
      table: {
        head: ["Factibilidad", "Resultado", "Evidencia principal", "De qué depende"],
        rows: [
          ["**Técnica**", "Factible", "El núcleo opera en una sede de prueba; dos iteraciones cerradas y 633 pruebas automáticas sin fallas.", "Prueba de carga y continuidad de los servicios de Meta y de MercadoPago."],
          ["**Comercial**", "Factible, **condicionada a la captación**", "192 sedes abordables y unas 115 factibles; equilibrio con 9 complejos.", "La velocidad de captación: un alta por mes durante 2027."],
          ["**Administrativa**", "Factible", "Estructura en red con cuatro sectores, contador externo y rutina de control.", "Facturación de la suscripción y alta autogestionada operativas antes del segundo anillo, en 2028."],
          ["**Legal**", "Factible", "Encuadre tributario definido: Monotributo y paso previsto a una SAS.", "Inscripción de las bases de datos, registro de la marca y políticas de los proveedores."],
        ],
      },
    },
  ],
};
