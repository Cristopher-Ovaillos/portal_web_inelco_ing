import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';

export interface Calificaciones {
  promedio: number | null;
  calificadas: number;
  cerradas: number;
  items: {
    consulta_id: number;
    cliente_id: string | null;
    calificacion_atencion: number;
    comentario_calificacion: string | null;
    fecha_cierre: string;
  }[];
}

// lo que los clientes calificaron de las consultas cerradas de un empleado.
// la API deja pedir las propias a quien atiende y las de cualquiera a quien ve metricas
export function useCalificaciones(empleadoId: string | null, pagina: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['calificaciones', empleadoId, pagina],
    queryFn: () => api.get<Calificaciones>(armarUrl(`${servicios.tickets}/consultas/calificaciones`, { empleado_id: empleadoId, page: pagina })),
    select: (respuesta) => ({ resumen: respuesta.data, paginacion: respuesta.pagination }),
    enabled: empleadoId !== null,
    placeholderData: keepPreviousData,
  });
}
