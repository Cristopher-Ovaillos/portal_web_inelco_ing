import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { Empleado } from '../types';

// los mismos nombres que acepta la API en la direccion. los vacios no se mandan
export interface FiltrosEmpleados {
  page?: number;
  limit?: number;
  search?: string;
  estado?: string;
  especialidad_id?: string | number;
  permiso?: string;
}

// la lista completa con permisos y especialidades. la ve quien administra el equipo y quien reparte consultas
export function useEmpleados(filtros: FiltrosEmpleados) {
  const api = useApi();
  return useQuery({
    queryKey: ['empleados', 'lista', filtros],
    queryFn: () => api.get<Empleado[]>(armarUrl(`${servicios.users}/empleados`, { ...filtros })),
    select: (respuesta) => ({ empleados: respuesta.data, paginacion: respuesta.pagination }),
    placeholderData: keepPreviousData,
  });
}
