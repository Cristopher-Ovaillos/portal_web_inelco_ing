import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';
import type { ConsultaDetalle } from '../types';

// la clave empieza con 'consultas' para que invalidar las consultas tambien refresque el detalle.
// se vuelve a pedir cada tanto porque el estado lo cambia tambien la otra persona de la conversacion
export function useConsulta(consultaId: number) {
  const api = useApi();
  return useQuery({
    queryKey: ['consultas', 'detalle', consultaId],
    queryFn: async () => {
      const respuesta = await api.get<ConsultaDetalle>(`${servicios.tickets}/consultas/${consultaId}`);
      return respuesta.data;
    },
    staleTime: 10_000,
    // Los cambios hechos en esta pantalla invalidan la consulta de inmediato.
    // La comprobación periódica cubre cambios de otra persona y se detiene al cerrar.
    refetchInterval: (query) => query.state.data?.estado === 'cerrada' ? false : 30_000,
    refetchIntervalInBackground: false,
  });
}
