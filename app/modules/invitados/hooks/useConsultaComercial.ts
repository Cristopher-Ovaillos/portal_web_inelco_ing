import { useMutation, useQuery } from '@tanstack/react-query';
import { http, servicios } from '../../../shared/api/httpClient';
import type { ConsultaComercialCreada, TopicoComercial } from '../types';

// estas dos rutas las deja pasar el gateway sin token: son lo unico que usa alguien sin sesion
export function useTopicosComerciales() {
  return useQuery({
    queryKey: ['topicos', 'comerciales'],
    queryFn: async () => {
      const respuesta = await http<TopicoComercial[]>(`${servicios.tickets}/topicos/comerciales`);
      return respuesta.data;
    },
  });
}

export function useEnviarConsultaComercial() {
  return useMutation({
    mutationFn: (cuerpo: object) =>
      http<ConsultaComercialCreada>(`${servicios.tickets}/consultas/comerciales`, {
        method: 'POST',
        body: JSON.stringify(cuerpo),
      }),
  });
}
