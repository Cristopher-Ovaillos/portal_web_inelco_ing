import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http, servicios } from '../../../shared/api/httpClient';
import type { Mensaje } from '../../chat/types';

// el invitado no tiene sesion: su sala se identifica con el codigo que recibio al enviar la consulta
export function useMensajesInvitado(codigo: string) {
  return useQuery({
    queryKey: ['invitado', 'mensajes', codigo],
    queryFn: () => http<Mensaje[]>(`${servicios.chat}/chats/invitado/${codigo}/mensajes`),
    //la API entrega primero el mas nuevo, la pantalla los quiere en orden de lectura
    select: (respuesta) => [...respuesta.data].reverse(),
    //no hay conexion en vivo con el servidor: se vuelve a pedir cada pocos segundos
    staleTime: 10_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

export function useEnviarMensajeInvitado(codigo: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (contenido: string) =>
      http<Mensaje>(`${servicios.chat}/chats/invitado/${codigo}/mensajes`, {
        method: 'POST',
        body: JSON.stringify({ contenido: contenido }),
      }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['invitado', 'mensajes', codigo] }),
  });
}
