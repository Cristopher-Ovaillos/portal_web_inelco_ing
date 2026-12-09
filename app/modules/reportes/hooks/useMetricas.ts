import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';

export interface Metricas {
  fecha_inicio: string;
  fecha_fin: string;
  // creadas dentro del rango
  total_consultas: number;
  // cerradas dentro del rango
  resueltas: number;
  tiempo_promedio_resolucion_min: number | null;
  // de las creadas, cuantas se reabrieron alguna vez
  tasa_reapertura_pct: number;
  // de las resueltas, cuantas se cerraron sin empleado asignado
  autogestion_pct: number;
  satisfaccion_promedio: number | null;
  por_topico: { topico_id: number; topico_nombre: string; total: number }[];
  resueltas_por_dia: { fecha: string; total: number }[];
  // lo que cada empleado tiene sin cerrar hoy, sin importar el rango
  carga_por_empleado: { empleado_id: string; abiertas: number; en_progreso: number }[];
}

// las fechas son del calendario (AAAA-MM-DD) y el rango es cerrado: incluye el primer y el ultimo dia
export function useMetricas(fechaInicio: string, fechaFin: string) {
  const api = useApi();
  const rangoValido = fechaInicio !== '' && fechaFin !== '' && fechaInicio <= fechaFin;
  return useQuery({
    queryKey: ['metricas', fechaInicio, fechaFin],
    queryFn: async () => {
      const respuesta = await api.get<Metricas>(armarUrl(`${servicios.tickets}/consultas/metricas`, { fecha_inicio: fechaInicio, fecha_fin: fechaFin }));
      return respuesta.data;
    },
    enabled: rangoValido,
    placeholderData: keepPreviousData,
  });
}
