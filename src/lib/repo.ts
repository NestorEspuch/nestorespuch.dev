export const trozosNombre = (nombre: string): string[] => nombre.match(/[^.]*(\.|$)/g)?.filter(Boolean) ?? [nombre];
