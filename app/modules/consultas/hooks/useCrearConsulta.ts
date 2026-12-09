import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

// quien es el cliente lo decide el gateway con la sesion: no se manda en el cuerpo
export function useCrearConsulta(tipo: 'tecnica' | 'comercial') {
  const api = useApi();
  const cache = useQueryClient();
  const ruta = tipo === 'tecnica' ? 'tecnicas' : 'comerciales';

  return useMutation({
    mutationFn: (cuerpo: object) => api.post<{ id: number }>(`${servicios.tickets}/consultas/${ruta}`, cuerpo),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['consultas'] }),
  });
}
