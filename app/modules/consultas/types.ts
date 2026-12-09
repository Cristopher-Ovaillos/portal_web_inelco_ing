import type { Solucion } from '../soluciones/types';

export type EstadoConsulta = 'abierta' | 'en_progreso' | 'cerrada';

export interface Consulta {
  id: number;
  tipo: 'tecnica' | 'comercial';
  cliente_id: string | null;
  empleado_id: string | null;
  topico_id: number;
  topico_nombre: string;
  especialidad_id: number | null;
  prioridad_id: number;
  prioridad_nombre: string;
  estado: EstadoConsulta;
  descripcion: string;
  fue_autogestionada: boolean;
  intervencion_ia: boolean;
  veces_reabierta: number;
  es_frecuente: boolean;
  calificacion_atencion: number | null;
  comentario_calificacion: string | null;
  fecha_creacion: string;
  fecha_actualizacion: string;
  fecha_cierre: string | null;
  // solo las tecnicas traen el sistema afectado, y solo las comerciales los datos del invitado
  sistema_externo_id: string | null;
  datos_sistema_cache: unknown;
  guest_nombre: string | null;
  guest_email: string | null;
  guest_telefono: string | null;
  derivada_a_ventas: boolean | null;
}

// el detalle suma la foto del sistema al abrirse y las soluciones de la consulta
export interface ConsultaDetalle extends Consulta {
  soluciones: Solucion[];
}
