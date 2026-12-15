export interface Sorteo { id: string; nombre: string; inicio: string; fin: string; condiciones: string; cantidad_ganadores: number; ejecutado: boolean; participantes: string[]; ganadores: string[] }
export interface CrearSorteoDTO { nombre: string; inicio: string; fin: string; condiciones: string; cantidad_ganadores: number }
