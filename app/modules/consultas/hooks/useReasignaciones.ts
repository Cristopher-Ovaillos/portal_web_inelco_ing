import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

export interface Reasignacion {
  id: number;
  consulta_id: number;
  // null en la primera asignacion, cuando nadie la tenia
  tecnico_origen_id: string | null;
  tecnico_destino_id: string;
  motivo: string | null;
  fecha_asignacion: string;
}

// de la mas reciente a la mas antigua. la clave empieza con 'consultas' para que asignar la consulta la renueve
export function useReasignaciones(consultaId: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['consultas', 'reasignaciones', consultaId],
    queryFn: async () => {
      const respuesta = await api.get<Reasignacion[]>(`${servicios.tickets}/consultas/${consultaId}/reasignaciones`);
      return respuesta.data;
    },
  });
}
