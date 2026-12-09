import { Paper, Typography } from '@mui/material';
import { Dato } from '../../../shared/components/Dato';
import { useCliente } from '../hooks/useCliente';

interface Props {
  clienteId: string | null;
  // una consulta de un invitado no tiene cliente: los datos son los que dejo en el formulario
  invitado?: { nombre: string | null; email: string | null; telefono: string | null };
}

// quien hizo la consulta y como contactarlo, para el equipo
export function DatosCliente({ clienteId, invitado }: Props) {
  const cliente = useCliente(clienteId);

  let filas = null;
  if (clienteId === null) {
    filas = (
      <>
        <Dato nombre="Invitado">{invitado?.nombre ?? '—'}</Dato>
        <Dato nombre="Email">{invitado?.email ?? '—'}</Dato>
        <Dato nombre="Teléfono">{invitado?.telefono ?? '—'}</Dato>
      </>
    );
  } else if (cliente.data) {
    filas = (
      <>
        <Dato nombre="Razón social">{cliente.data.razon_social}</Dato>
        <Dato nombre="Contacto">{cliente.data.nombre_completo}</Dato>
        <Dato nombre="Email">{cliente.data.email}</Dato>
        <Dato nombre="Teléfono">{cliente.data.telefono ?? '—'}</Dato>
      </>
    );
  } else if (cliente.isError) {
    filas = <Typography color="text.secondary" sx={{ fontSize: 14 }}>No se pudieron cargar los datos del cliente.</Typography>;
  }

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-cliente" sx={{ p: 2 }}>
      <Typography id="titulo-cliente" component="h2" sx={{ fontSize: 16, fontWeight: 600, mb: 0.5 }}>Cliente</Typography>
      {filas}
    </Paper>
  );
}
