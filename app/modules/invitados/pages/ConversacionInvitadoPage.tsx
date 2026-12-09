import { useParams } from 'react-router';
import { Paper } from '@mui/material';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { CajaMensaje } from '../../chat/components/CajaMensaje';
import { ListaMensajes } from '../../chat/components/ListaMensajes';
import type { Mensaje } from '../../chat/types';
import { useEnviarMensajeInvitado, useMensajesInvitado } from '../hooks/useConversacion';

export const handle = { titulo: 'Tu consulta comercial' };

export function meta() {
  return [{ title: 'Tu consulta comercial · Inelco Soporte' }];
}

// el invitado no tiene nombre ni usuario: sus mensajes son los que no traen usuario_id
function autorDe(mensaje: Mensaje) {
  if (mensaje.tipo_remitente === 'ia') {
    return { nombre: 'Asistente', propio: false };
  }
  if (mensaje.usuario_id === null) {
    return { nombre: 'Vos', propio: true };
  }
  return { nombre: 'Equipo de Inelco', propio: false };
}

export default function ConversacionInvitadoPage() {
  const { codigo = '' } = useParams();
  const mensajes = useMensajesInvitado(codigo);
  const enviar = useEnviarMensajeInvitado(codigo);

  if (mensajes.isPending) {
    return <Cargando />;
  }
  if (mensajes.isError) {
    return <ErrorCarga error={mensajes.error} reintentar={() => mensajes.refetch()} />;
  }

  return (
    <Paper variant="outlined" sx={{ display: 'flex', flexDirection: 'column', height: 520, overflow: 'hidden' }}>
      <ListaMensajes mensajes={mensajes.data} autorDe={autorDe} />
      <CajaMensaje onEnviar={(texto) => enviar.mutateAsync(texto)} />
    </Paper>
  );
}
