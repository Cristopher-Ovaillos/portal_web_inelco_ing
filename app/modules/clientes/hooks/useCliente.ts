import { useQuery } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';
import { ApiError } from '../../../shared/api/httpClient';
import type { Cliente } from '../types';

// las consultas guardan solo el id del cliente: cada fila pide su ficha y la clave evita repetir el pedido
// cuando un mismo cliente aparece en varias filas
export function useCliente(clienteId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['clientes', clienteId],
    queryFn: async () => {
      const respuesta = await api.get<Cliente>(`${servicios.users}/clientes/${clienteId}`);
      return respuesta.data;
    },
    enabled: clienteId !== null,
    staleTime: 5 * 60_000,
    // Un 404 de users es definitivo para esta petición: repetirlo no recupera la ficha.
    retry: (fallos, error) => !(error instanceof ApiError && error.status === 404) && fallos < 2,
  });
}
