import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Consulta } from '../types';

// los mismos nombres que acepta la API en la direccion. los vacios no se mandan
export interface FiltrosConsultas {
  page?: number;
  limit?: number;
  estado?: string;
  tipo?: string;
  prioridad_id?: string | number;
  topico_id?: string | number;
  empleado_id?: string;
  search?: string;
  orden?: string;
}

// la lista que ve cada persona la decide la API segun quien es: un cliente recibe solo las suyas.
// los filtros van en la clave para que cada combinacion tenga su propio cache,
// y keepPreviousData deja a la vista la pagina anterior mientras llega la siguiente
export function useConsultas(filtros: FiltrosConsultas, intervalo?: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['consultas', 'lista', filtros],
    queryFn: () => api.get<Consulta[]>(armarUrl(`${servicios.tickets}/consultas`, { ...filtros })),
    select: (respuesta) => ({ consultas: respuesta.data, paginacion: respuesta.pagination }),
    placeholderData: keepPreviousData,
    refetchInterval: intervalo,
  });
}
