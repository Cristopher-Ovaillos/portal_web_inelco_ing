import { Box, Button, Typography } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useAccionConsulta } from '../hooks/useAccionConsulta';

// tomar una consulta libre. si otra persona la tomo un instante antes, la API responde 409 y el mensaje queda en la fila
export function BotonTomar({ consultaId, empleadoId }: { consultaId: number; empleadoId: string }) {
  const tomar = useAccionConsulta(consultaId, 'PUT', 'asignar-empleado');

  return (
    <Box sx={{ display: 'grid', justifyItems: 'end', gap: 0.5 }}>
      <Button size="small" variant="contained" disabled={tomar.isPending} onClick={() => tomar.mutate({ empleado_id: empleadoId })}>
        Tomar
      </Button>
      {tomar.isError && <Typography color="error" sx={{ fontSize: 12 }}>{mensajeDeError(tomar.error)}</Typography>}
    </Box>
  );
}
