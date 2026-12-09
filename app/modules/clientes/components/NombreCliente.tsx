import { useCliente } from '../hooks/useCliente';

// quien consulta: la razon social del cliente, o el nombre que dejo un invitado cuando no tiene cuenta
export function NombreCliente({ clienteId, invitado }: { clienteId: string | null; invitado?: string | null }) {
  const cliente = useCliente(clienteId);

  if (clienteId === null) {
    return <>{invitado ?? 'Invitado'}</>;
  }
  if (cliente.data) {
    return <>{cliente.data.razon_social}</>;
  }
  if (cliente.isError) {
    return <>Cliente no disponible</>;
  }
  return <>—</>;
}
