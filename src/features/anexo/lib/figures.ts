/**
 * The figures of the delivered document (version 9, 269 pages) that the annex shows:
 * size of the file in `public/anexo`, the caption as printed and the page of the PDF.
 * Generated from the document: do not edit by hand.
 */
export interface AnnexFigure {
  width: number;
  height: number;
  caption: string;
  page: number;
}

export const FIGURES: Readonly<Record<number, AnnexFigure>> = {
  1: { width: 1600, height: 1107, page: 17, caption: "Matriz negocio–cultura de e-Predios según el riesgo y el ritmo de la actividad" },
  2: { width: 1600, height: 1157, page: 17, caption: "Matriz producto–cultura de e-Predios: cultura fuego" },
  9: { width: 1600, height: 1085, page: 24, caption: "Corazón de la misión de e-Predios" },
  10: { width: 1600, height: 1205, page: 25, caption: "Coordenadas producto–mercado de e-Predios" },
  11: { width: 1600, height: 1353, page: 26, caption: "Subsistema empresa de la economía entrepreneur aplicado a e-Predios" },
  12: { width: 1600, height: 1023, page: 27, caption: "Tres productos en uno de e-Predios" },
  13: { width: 1551, height: 565, page: 29, caption: "Expresiones de satisfacción (S, ISC) y de valor (PF + PI ≥ PE) utilizadas en el plan" },
  14: { width: 1600, height: 1111, page: 31, caption: "Secuencia de crecimiento de e-Predios en la matriz de Ansoff" },
  15: { width: 1600, height: 1143, page: 33, caption: "Estrategia genérica de e-Predios: enfoque por diferenciación en un segmento" },
  16: { width: 1600, height: 1050, page: 33, caption: "Modalidad de ingreso de e-Predios según la matriz de Yip: ataque lateral" },
  17: { width: 1600, height: 1219, page: 47, caption: "Cinco fuerzas competitivas del sector de software de gestión y reserva para complejos de pádel" },
  18: { width: 1600, height: 1198, page: 51, caption: "Red de valor de e-Predios: clientes, proveedores, competidores y complementadores" },
  19: { width: 1600, height: 1388, page: 52, caption: "Modelo competitivo en red de e-Predios con la influencia ponderada de cada actor (escala de 1 a 5)" },
  20: { width: 1600, height: 1037, page: 54, caption: "Cadena de valor de e-Predios" },
  21: { width: 1600, height: 1015, page: 56, caption: "Posición competitiva inicial de e-Predios como comando de nicho" },
  22: { width: 1600, height: 1042, page: 61, caption: "Embudo de segmentación de e-Predios con la cantidad que supera cada filtro: mercado potencial, mercado abordable, mercado factible y objetivo de captación" },
  23: { width: 1600, height: 892, page: 66, caption: "Cronograma operativo de 36 meses por programa y actividad" },
  24: { width: 1600, height: 1086, page: 73, caption: "Mapa perceptual de e-Predios frente a las alternativas relevadas" },
  25: { width: 1600, height: 1065, page: 73, caption: "Mapa vincular de e-Predios con la hipótesis de vínculo pragmático" },
  26: { width: 1600, height: 672, page: 74, caption: "Cálculo ilustrativo de la satisfacción del cliente a partir de la expectativa y la prestación percibida" },
  27: { width: 1600, height: 1070, page: 75, caption: "Cuatro niveles de producto de e-Predios" },
  28: { width: 1600, height: 1065, page: 76, caption: "Superposición de las matrices negocio–cultura y producto–cultura de e-Predios" },
  29: { width: 1600, height: 1110, page: 79, caption: "Ubicación de e-Predios en la matriz de estrategias de precio: estrategia activa con precios altos" },
  35: { width: 1600, height: 1150, page: 89, caption: "Estructura organizacional en red de e-Predios, con cuatro sectores de responsabilidad y red habilitadora externa" },
  36: { width: 1600, height: 1103, page: 91, caption: "Organigramas de e-Predios por etapa de evolución: lanzamiento, incorporación de soporte y constitución de la SAS" },
  37: { width: 1600, height: 1232, page: 93, caption: "Modalidades de trabajo humano–IA en e-Predios según el tipo de tarea y la etapa de la estructura" },
  38: { width: 1600, height: 892, page: 103, caption: "Ingresos y egresos mensuales con impuestos en el escenario base" },
  39: { width: 1600, height: 914, page: 103, caption: "Flujo de fondos acumulado y recupero de la inversión en el escenario base" },
  40: { width: 1600, height: 814, page: 106, caption: "VAN por escenario de riesgo" },
  43: { width: 1600, height: 732, page: 135, caption: "Ciclo de vida de una Reserva con pseudoestados inicial y final; cada nota asocia la regla de negocio a su transición" },
  49: { width: 1600, height: 1440, page: 142, caption: "Casos de uso de la Iteración 1. CU-02 incluye a CU-01 porque no se puede ofrecer un turno sin haber consultado la disponibilidad real; CU-08 extiende a CU-03 porque sólo se ejecuta en el caso excepcional de un pago en término detectado después de la expiración" },
  50: { width: 1600, height: 974, page: 148, caption: "Arquitectura de la aplicación: clientes, capas de la API y servicios externos" },
  52: { width: 1600, height: 958, page: 150, caption: "Secuencia de conciliación de la transferencia y confirmación (CU-03)" },
  61: { width: 1600, height: 2409, page: 177, caption: "Modelo de dominio conceptual común: asociaciones nombradas, multiplicidad en ambos extremos, composición y agregación" },
  68: { width: 1600, height: 2123, page: 221, caption: "Grafo de flujo de confirmPaymentByAmount(): 16 nodos, 22 aristas y 7 nodos predicado" },
  82: { width: 1600, height: 1079, page: 255, caption: "Business Model Canvas de e-Predios" },
};

/** Where the file of a figure is served from. */
export function figureSrc(n: number): string {
  return `/anexo/f${String(n).padStart(2, "0")}.webp`;
}
