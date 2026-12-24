const acciones = ["seccion", "enlace", "externo", "visor", "descarga"] as const;

export type Accion = (typeof acciones)[number];

export const esAccion = (valor: string | undefined): valor is Accion => acciones.includes(valor as Accion);
