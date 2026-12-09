import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Solucion } from '../../soluciones/types';

export interface ConsultaResuelta {
  consulta_id: number;
  topico_id: number;
  topico_nombre: string;
  especialidad_id: number | null;
  descripcion: string;
  fecha_cierre: string;
  solucion: Solucion;
}

export interface FiltrosResueltas {
  page: number;
  q: string;
  topico_id?: string;
  tipo_solucion?: string;
}

// busca entre las consultas cerradas con una solucion verificada, para reutilizar lo que ya funciono.
// la API pide al menos 2 letras en q: con menos no se pregunta nada
export function useResueltas(filtros: FiltrosResueltas) {
  const api = useApi();
  return useQuery({
    queryKey: ['consultas', 'resueltas', filtros],
    queryFn: () => api.get<ConsultaResuelta[]>(armarUrl(`${servicios.tickets}/consultas/resueltas`, { ...filtros })),
    select: (respuesta) => ({ resultados: respuesta.data, paginacion: respuesta.pagination }),
    enabled: filtros.q.trim().length >= 2,
    placeholderData: keepPreviousData,
  });
}
