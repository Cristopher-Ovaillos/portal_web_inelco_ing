import { Alert, Box, Paper, Typography } from '@mui/material';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { useEnviarMensaje, useMensajes, useSalaDeConsulta } from '../hooks/useSala';
import type { Autor, Mensaje } from '../types';
import { CajaMensaje } from './CajaMensaje';
import { ListaMensajes } from './ListaMensajes';

interface Props {
  consultaId: number;
  autorDe: (mensaje: Mensaje) => Autor;
  // cuando no puede escribir se dice por que, para que el campo ausente no parezca un error
  sinEscribir?: string;
  consultaAbierta: boolean;
  titulo?: string;
  detalle?: string;
}

export function SalaChat({ consultaId, autorDe, sinEscribir, consultaAbierta, titulo = 'Conversación', detalle }: Props) {
  const sala = useSalaDeConsulta(consultaId);
  const mensajes = useMensajes(sala.data?.id, consultaAbierta);
  const enviar = useEnviarMensaje(sala.data?.id);

  let contenido = null;
  if (sala.isPending || (sala.data && mensajes.isPending)) {
    contenido = <Box sx={{ p: 2 }}><Cargando /></Box>;
  } else if (sala.isError) {
    contenido = <Box sx={{ p: 2 }}><ErrorCarga error={sala.error} reintentar={() => sala.refetch()} /></Box>;
  } else if (mensajes.isError) {
    contenido = <Box sx={{ p: 2 }}><ErrorCarga error={mensajes.error} reintentar={() => mensajes.refetch()} /></Box>;
  } else if (mensajes.data) {
    contenido = (
      <>
        <ListaMensajes mensajes={mensajes.data} autorDe={autorDe} />
        {sinEscribir ? (
          <Alert severity="info" sx={{ borderRadius: 0 }}>{sinEscribir}</Alert>
        ) : (
          <CajaMensaje onEnviar={(texto) => enviar.mutateAsync(texto)} />
        )}
      </>
    );
  }

  return (
    <Paper variant="outlined" component="section" aria-label={titulo} sx={{ display: 'flex', flexDirection: 'column', height: 520, overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Typography component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>{titulo}</Typography>
        {detalle && <Typography color="text.secondary" sx={{ fontSize: 14 }}>{detalle}</Typography>}
      </Box>
      {contenido}
    </Paper>
  );
}
