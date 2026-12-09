export type EstadoEmpleo = 'activo' | 'licencia' | 'baja';

export interface Empleado {
  // el id de empleado es el que usan las consultas como empleado_id, distinto del usuario_id
  id: string;
  usuario_id: string;
  email: string;
  nombre_completo: string;
  telefono: string | null;
  activo: boolean;
  estado: EstadoEmpleo;
  fecha_ingreso: string;
  // codigos de permiso, por ejemplo VER_CONSULTAS
  permisos: string[];
  especialidades: { id: number; nombre: string; descripcion: string | null }[];
}
