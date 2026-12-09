import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

export interface Usuario {
  id: string;
  email: string;
  nombre_completo: string;
  telefono: string | null;
  tipo: 'cliente' | 'empleado';
  last_login: string | null;
}

// los datos personales de quien tiene la sesion. el email lo da el proveedor de identidad y no se edita aca
export function usePerfil(usuarioId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['perfil', usuarioId],
    queryFn: async () => {
      const respuesta = await api.get<Usuario>(`${servicios.users}/usuarios/${usuarioId}`);
      return respuesta.data;
    },
    enabled: usuarioId !== undefined,
  });
}

export function useGuardarPerfil(usuarioId: string) {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo: { nombre_completo: string; telefono: string | null }) =>
      api.put<Usuario>(`${servicios.users}/usuarios/${usuarioId}`, cuerpo),
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['perfil'] });
      // el nombre tambien lo muestra la sesion y las listas de nombres
      cache.invalidateQueries({ queryKey: ['sesion'] });
      cache.invalidateQueries({ queryKey: ['empleados'] });
    },
  });
}
