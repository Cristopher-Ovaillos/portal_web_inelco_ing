import { Alert, Button, Paper, Typography } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useAccionConsulta } from '../hooks/useAccionConsulta';
import type { ConsultaDetalle } from '../types';

// cada boton vale solo en cierto estado: mostrar uno de mas lleva a un 409
export function AccionesCliente({ consulta, onCalificar }: { consulta: ConsultaDetalle; onCalificar: () => void }) {
  const pedirTecnico = useAccionConsulta(consulta.id, 'POST', 'solicitar-tecnico');
  const reabrir = useAccionConsulta(consulta.id, 'POST', 'reabrir');

  const puedePedirTecnico = consulta.estado !== 'cerrada' && consulta.empleado_id === null && consulta.tipo === 'tecnica';
  const puedeReabrir = consulta.estado === 'cerrada';
  const puedeCalificar = consulta.estado === 'cerrada' && consulta.calificacion_atencion === null;
  if (!puedePedirTecnico && !puedeReabrir) {
    return null;
  }

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-acciones" sx={{ p: 2, display: 'grid', gap: 1.5 }}>
      <Typography id="titulo-acciones" component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>Acciones</Typography>
      {pedirTecnico.isSuccess && (
        <Alert severity="info">
          Tu pedido quedó registrado. Todavía no hay un técnico asignado: la consulta queda en espera hasta que alguien la tome.
        </Alert>
      )}
      {pedirTecnico.isError && <Alert severity="error">{mensajeDeError(pedirTecnico.error)}</Alert>}
      {reabrir.isError && <Alert severity="error">{mensajeDeError(reabrir.error)}</Alert>}
      {puedePedirTecnico && (
        <Button variant="contained" disabled={pedirTecnico.isPending || pedirTecnico.isSuccess} onClick={() => pedirTecnico.mutate(undefined)}>
          Pedir un técnico
        </Button>
      )}
      {puedeCalificar && (
        <Button variant="contained" onClick={onCalificar}>
          Calificar la atención
        </Button>
      )}
      {puedeReabrir && (
        <Button variant="outlined" disabled={reabrir.isPending} onClick={() => reabrir.mutate(undefined)}>
          La falla sigue: reabrir
        </Button>
      )}
    </Paper>
  );
}
