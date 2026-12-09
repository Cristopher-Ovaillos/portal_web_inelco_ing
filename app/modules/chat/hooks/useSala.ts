import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Mensaje, Participante, Sala } from '../types';

// la sala de una consulta nace con ella: se busca por el numero de la consulta
export function useSalaDeConsulta(consultaId: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['chat', 'sala', consultaId],
    queryFn: async () => {
      const respuesta = await api.get<Sala>(`${servicios.chat}/chats/consulta/${consultaId}`);
      return respuesta.data;
    },
  });
}

// no hay conexion en vivo con el servidor: los mensajes se vuelven a pedir cada pocos segundos mientras la pestaña esta a la vista.
// la API entrega primero el mas nuevo y la pantalla los quiere en orden de lectura
export function useMensajes(chatId: number | undefined, consultaAbierta: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: ['chat', 'mensajes', chatId],
    queryFn: () => api.get<Mensaje[]>(armarUrl(`${servicios.chat}/chats/${chatId}/mensajes`, { limit: 100 })),
    select: (respuesta) => [...respuesta.data].reverse(),
    enabled: chatId !== undefined,
    staleTime: 10_000,
    // No hay WebSocket implementado. Se consulta solo mientras el caso sigue abierto;
    // React Query pausa el intervalo cuando la pestaña queda en segundo plano.
    refetchInterval: consultaAbierta ? 15_000 : false,
    refetchIntervalInBackground: false,
  });
}

export function useEnviarMensaje(chatId: number | undefined) {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (contenido: string) => api.post<Mensaje>(`${servicios.chat}/chats/${chatId}/mensajes`, { contenido: contenido }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['chat', 'mensajes', chatId] }),
  });
}

export function useParticipantes(chatId: number | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['chat', 'participantes', chatId],
    queryFn: async () => {
      const respuesta = await api.get<Participante[]>(`${servicios.chat}/chats/${chatId}/participantes`);
      return respuesta.data;
    },
    enabled: chatId !== undefined,
  });
}
