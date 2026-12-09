import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

export interface Permiso {
  id: number;
  codigo: string;
  descripcion: string | null;
}

// el catalogo de permisos que se pueden dar a un empleado. solo lo ve quien administra el equipo
export function usePermisos() {
  const api = useApi();
  return useQuery({
    queryKey: ['permisos'],
    queryFn: async () => {
      const respuesta = await api.get<Permiso[]>(`${servicios.users}/permisos`);
      return respuesta.data;
    },
    staleTime: 5 * 60_000,
  });
}
