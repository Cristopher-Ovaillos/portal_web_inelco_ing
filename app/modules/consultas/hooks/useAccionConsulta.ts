import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

// una accion sobre una consulta es un pedido a /consultas/:id/<ruta>. despues de hacerla se marcan como viejos
// el detalle y las listas, para que no muestren el estado anterior
export function useAccionConsulta(consultaId: number, metodo: 'POST' | 'PUT' | 'PATCH', ruta: string) {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo?: object) => api.pedir(metodo, `${servicios.tickets}/consultas/${consultaId}/${ruta}`, cuerpo),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['consultas'] }),
  });
}
