export interface Topico {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  // un topico sin especialidad es comercial
  tipo: 'tecnica' | 'comercial';
  prioridad_id: number;
  prioridad_nombre: string;
  especialidad_id: number | null;
}

export interface Prioridad {
  id: number;
  nombre: string;
}

export interface Especialidad {
  id: number;
  nombre: string;
  descripcion: string | null;
}
