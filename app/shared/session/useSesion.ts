import { useAuth0 } from '@auth0/auth0-react';
import { useQuery } from '@tanstack/react-query';
import { servicios } from '../api/httpClient';
import { useApi } from '../api/useApi';

// lo que el gateway responde en /auth/me: quien es la persona en Inelco y que puede hacer
export interface Sesion {
  usuario_id: string;
  email: string;
  nombre_completo: string;
  activo: boolean;
  tipo: 'cliente' | 'empleado';
  cliente_id: string | null;
  empleado_id: string | null;
  permisos: string[];
  especialidades: number[];
}

// auth0 sabe que la persona inicio sesion, pero no quien es en Inelco ni sus permisos:
// eso lo responde el gateway. se pide una vez y queda en el cache mientras la pestaña este abierta
export function useSesion() {
  const { isAuthenticated, isLoading } = useAuth0();
  const api = useApi();

  const identidad = useQuery({
    queryKey: ['sesion'],
    queryFn: async () => {
      const respuesta = await api.get<Sesion>(`${servicios.users}/auth/me`);
      return respuesta.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const sesion = identidad.data;

  // verdadero si tiene al menos uno de los permisos pedidos
  function tiene(...codigos: string[]) {
    if (!sesion) {
      return false;
    }
    return codigos.some((codigo) => sesion.permisos.includes(codigo));
  }

  return {
    autenticado: isAuthenticated,
    cargando: isLoading || (isAuthenticated && identidad.isPending),
    error: identidad.error,
    sesion: sesion,
    tiene: tiene,
  };
}
