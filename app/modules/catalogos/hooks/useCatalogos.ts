import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Especialidad, Prioridad, Topico } from '../types';

// los catalogos casi no cambian: se piden una vez y se reusan en cada formulario y filtro
const CINCO_MINUTOS = 5 * 60_000;

export function useTopicos(tipo?: 'tecnica' | 'comercial') {
  const api = useApi();
  return useQuery({
    queryKey: ['topicos', tipo],
    queryFn: async () => {
      const respuesta = await api.get<Topico[]>(armarUrl(`${servicios.tickets}/topicos`, { tipo: tipo, activo: true }));
      return respuesta.data;
    },
    staleTime: CINCO_MINUTOS,
  });
}

export function usePrioridades() {
  const api = useApi();
  return useQuery({
    queryKey: ['prioridades'],
    queryFn: async () => {
      const respuesta = await api.get<Prioridad[]>(`${servicios.tickets}/prioridades`);
      return respuesta.data;
    },
    staleTime: CINCO_MINUTOS,
  });
}

export function useEspecialidades() {
  const api = useApi();
  return useQuery({
    queryKey: ['especialidades'],
    queryFn: async () => {
      const respuesta = await api.get<Especialidad[]>(`${servicios.users}/especialidades`);
      return respuesta.data;
    },
    staleTime: CINCO_MINUTOS,
  });
}

// quien administra el catalogo necesita ver tambien los topicos dados de baja, que los formularios de consulta no ofrecen
export function useTodosLosTopicos() {
  const api = useApi();
  return useQuery({
    queryKey: ['topicos', 'todos'],
    queryFn: async () => {
      const respuesta = await api.get<Topico[]>(`${servicios.tickets}/topicos`);
      return respuesta.data;
    },
  });
}
