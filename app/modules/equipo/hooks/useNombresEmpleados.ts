import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

interface NombreEmpleado {
  id: string;
  usuario_id: string;
  nombre_completo: string;
}

// cualquiera con sesion puede pedir los nombres: el cliente ve quien lo atiende sin tener acceso al resto de los datos.
// devuelve dos diccionarios porque las consultas guardan el id del empleado y los mensajes el del usuario
export function useNombresEmpleados() {
  const api = useApi();
  return useQuery({
    queryKey: ['empleados', 'nombres'],
    queryFn: async () => {
      const respuesta = await api.get<NombreEmpleado[]>(`${servicios.users}/empleados/nombres`);
      return respuesta.data;
    },
    staleTime: 5 * 60_000,
    select: (empleados) => {
      const porEmpleado: Record<string, string> = {};
      const porUsuario: Record<string, string> = {};
      for (const empleado of empleados) {
        porEmpleado[empleado.id] = empleado.nombre_completo;
        porUsuario[empleado.usuario_id] = empleado.nombre_completo;
      }
      return { porEmpleado: porEmpleado, porUsuario: porUsuario };
    },
  });
}
