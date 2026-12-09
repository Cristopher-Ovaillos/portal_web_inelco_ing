import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Solucion } from '../types';

// las soluciones viajan dentro del detalle de la consulta: al cambiar una se marca como vieja toda la consulta
export function useCambiarEstadoSolucion() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: 'aplicada' | 'verificada' | 'fallida' }) =>
      api.patch<Solucion>(`${servicios.tickets}/soluciones/${id}/estado`, { estado: estado }),
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['consultas'] });
      cache.invalidateQueries({ queryKey: ['soluciones'] });
    },
  });
}

// el tecnico asignado propone una solucion: nace en estado propuesta. el empleado lo pone el servidor desde la sesion
export function useProponerSolucion(consultaId: number) {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo: { descripcion: string; tipo: string }) =>
      api.post<Solucion>(`${servicios.tickets}/consultas/${consultaId}/soluciones`, { ...cuerpo, origen: 'tecnico' }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['consultas'] }),
  });
}

// el texto solo se edita mientras sigue en propuesta y lo edita quien la escribio
export function useEditarSolucion(solucionId: number) {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo: { descripcion: string; tipo: string }) =>
      api.put<Solucion>(`${servicios.tickets}/soluciones/${solucionId}`, cuerpo),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['consultas'] }),
  });
}

// la lista de soluciones de todas las consultas, para quien las aprueba.
// por aprobar es estado verificada con es_publica en false
export function useListaSoluciones(esPublica: boolean, pagina: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['soluciones', 'lista', esPublica, pagina],
    queryFn: () => api.get<Solucion[]>(armarUrl(`${servicios.tickets}/soluciones`, { estado: 'verificada', es_publica: esPublica, page: pagina })),
    select: (respuesta) => ({ soluciones: respuesta.data, paginacion: respuesta.pagination }),
    placeholderData: keepPreviousData,
  });
}

// publicar o quitar de las publicas. la API solo lo acepta con la solucion verificada
export function useHacerPublica() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ id, esPublica }: { id: number; esPublica: boolean }) =>
      api.patch<Solucion>(`${servicios.tickets}/soluciones/${id}/hacer-publica`, { es_publica: esPublica }),
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['soluciones'] });
      cache.invalidateQueries({ queryKey: ['consultas'] });
    },
  });
}
