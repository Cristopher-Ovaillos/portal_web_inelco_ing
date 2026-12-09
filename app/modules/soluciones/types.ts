export type EstadoSolucion = 'propuesta' | 'aplicada' | 'verificada' | 'fallida';
export type TipoSolucion = 'temporal' | 'definitiva' | 'parche';

export interface Solucion {
  id: number;
  consulta_id: number;
  // null cuando la propuso la IA
  empleado_id: string | null;
  descripcion: string;
  es_publica: boolean;
  origen: 'ia' | 'tecnico' | 'base_conocimiento';
  estado: EstadoSolucion;
  tipo: TipoSolucion;
  fecha_creacion: string;
  fecha_actualizacion: string;
}
