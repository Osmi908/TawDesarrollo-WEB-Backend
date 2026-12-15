export interface TransmisionLive { id: string; nombre: string; fecha: string; activa: boolean; producto_ids: string[]; destacados_ids: string[] }
export interface CrearTransmisionDTO { nombre: string; fecha?: string }
