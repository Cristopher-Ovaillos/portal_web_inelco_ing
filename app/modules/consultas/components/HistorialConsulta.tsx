import { Box, Paper, Typography } from '@mui/material';
import { formatearFecha } from '../../../shared/formato';
import { useParticipantes, useSalaDeConsulta } from '../../chat/hooks/useSala';
import { useReasignaciones } from '../hooks/useReasignaciones';

interface Props {
  consultaId: number;
  // nombres del equipo segun el id de empleado y segun el id de usuario
  porEmpleado: Record<string, string>;
  porUsuario: Record<string, string>;
  nombreDelCliente: string;
}

// quien paso por la consulta y quien esta en su conversacion: informacion interna del equipo
export function HistorialConsulta({ consultaId, porEmpleado, porUsuario, nombreDelCliente }: Props) {
  const reasignaciones = useReasignaciones(consultaId);
  // la sala ya la pidio el chat con esta misma clave, asi que no es otro pedido
  const sala = useSalaDeConsulta(consultaId);
  const participantes = useParticipantes(sala.data?.id);

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-historial" sx={{ p: 2, display: 'grid', gap: 2 }}>
      <Box>
        <Typography id="titulo-historial" component="h2" sx={{ fontSize: 16, fontWeight: 600, mb: 0.5 }}>Asignaciones</Typography>
        {reasignaciones.data?.length === 0 && <Typography color="text.secondary" sx={{ fontSize: 14 }}>Todavía nadie la tomó.</Typography>}
        {reasignaciones.data?.map((cambio) => {
          const origen = cambio.tecnico_origen_id ? (porEmpleado[cambio.tecnico_origen_id] ?? 'Otra persona') : null;
          const destino = porEmpleado[cambio.tecnico_destino_id] ?? 'Otra persona';
          return (
            <Box key={cambio.id} sx={{ py: 0.75, fontSize: 14 }}>
              <Box>{origen ? `${origen} → ${destino}` : `Asignada a ${destino}`}</Box>
              <Box sx={{ color: 'text.secondary', fontSize: 13 }}>
                {formatearFecha(cambio.fecha_asignacion)}
                {cambio.motivo ? ` · ${cambio.motivo}` : ''}
              </Box>
            </Box>
          );
        })}
      </Box>
      <Box>
        <Typography component="h2" sx={{ fontSize: 16, fontWeight: 600, mb: 0.5 }}>En la conversación</Typography>
        {participantes.data?.map((participante) => (
          <Box key={participante.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.5, fontSize: 14 }}>
            <span>{porUsuario[participante.usuario_id] ?? nombreDelCliente}</span>
            <Box component="span" sx={{ color: 'text.secondary' }}>{participante.rol_chat_nombre}</Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
