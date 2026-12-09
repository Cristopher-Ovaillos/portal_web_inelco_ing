import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { armarUrl } from '../../../shared/api/url';
import { useApi } from '../../../shared/api/useApi';
import type { ClienteForm } from '../schemas';
import type { Cliente } from '../types';

// los mismos nombres que acepta la API en la direccion. los vacios no se mandan
export interface FiltrosClientes {
  page?: number;
  limit?: number;
  search?: string;
  activo?: boolean;
}

export function useClientes(filtros: FiltrosClientes) {
  const api = useApi();
  return useQuery({
    queryKey: ['clientes', 'lista', filtros],
    queryFn: () => api.get<Cliente[]>(armarUrl(`${servicios.users}/clientes`, { ...filtros })),
    select: (respuesta) => ({ clientes: respuesta.data, paginacion: respuesta.pagination }),
    placeholderData: keepPreviousData,
  });
}

// lo que no se escribio viaja como ausente al crear y como null al editar, que es como la API distingue "no lo mando" de "lo borro"
function textoOAusente(texto: string) {
  if (texto === '') {
    return undefined;
  }
  return texto;
}

function textoONulo(texto: string) {
  if (texto === '') {
    return null;
  }
  return texto;
}

export function useCrearCliente() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (form: ClienteForm) => {
      const cuerpo = {
        usuario: { ...form.usuario, telefono: textoOAusente(form.usuario.telefono) },
        cliente: {
          razon_social: form.cliente.razon_social,
          direccion: textoOAusente(form.cliente.direccion),
          contacto_adicional: textoOAusente(form.cliente.contacto_adicional),
          info_comercial: textoOAusente(form.cliente.info_comercial),
        },
      };
      return api.post<Cliente>(`${servicios.users}/clientes`, cuerpo);
    },
    onSuccess: () => cache.invalidateQueries({ queryKey: ['clientes'] }),
  });
}

// los datos de la empresa y los del contacto viven en dos recursos distintos: son dos pedidos
export function useEditarCliente() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async ({ original, form }: { original: Cliente; form: ClienteForm }) => {
      await api.put(`${servicios.users}/clientes/${original.id}`, {
        razon_social: form.cliente.razon_social,
        direccion: textoONulo(form.cliente.direccion),
        contacto_adicional: textoONulo(form.cliente.contacto_adicional),
        info_comercial: textoONulo(form.cliente.info_comercial),
      });
      await api.put(`${servicios.users}/usuarios/${original.usuario_id}`, {
        nombre_completo: form.usuario.nombre_completo,
        telefono: textoONulo(form.usuario.telefono),
      });
    },
    onSettled: () => cache.invalidateQueries({ queryKey: ['clientes'] }),
  });
}

// dar de baja o reactivar la cuenta: el cliente deja de poder entrar, pero sus consultas quedan
export function useCambiarActivo() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ usuarioId, activo }: { usuarioId: string; activo: boolean }) =>
      api.patch(`${servicios.users}/usuarios/${usuarioId}`, { activo: activo }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ['clientes'] }),
  });
}
