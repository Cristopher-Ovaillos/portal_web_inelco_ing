import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { EtiquetaEstadoSolucion } from '../../../shared/components/Etiqueta';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useCambiarEstadoSolucion } from '../hooks/useSoluciones';
import type { Solucion } from '../types';

interface Props {
  soluciones: Solucion[];
  consultaCerrada: boolean;
  // confirmar y calificar cierra la consulta, que no es de este modulo: lo resuelve quien lo usa
  onConfirmar: (solucion: Solucion) => void;
}

const nombresTipo = { temporal: 'Temporal', definitiva: 'Definitiva', parche: 'Parche' };

// lo que el cliente ve de las soluciones propuestas: puede confirmarlas o decir que no funcionaron
export function PanelSoluciones({ soluciones, consultaCerrada, onConfirmar }: Props) {
  const cambiar = useCambiarEstadoSolucion();

  if (soluciones.length === 0) {
    return null;
  }

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-soluciones" sx={{ p: 2, display: 'grid', gap: 1.5 }}>
      <Typography id="titulo-soluciones" component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>Soluciones</Typography>
      {cambiar.isError && <Alert severity="error">{mensajeDeError(cambiar.error)}</Alert>}
      {soluciones.map((solucion) => {
        // solo una solucion que todavia no se resolvio puede confirmarse o rechazarse
        const abierta = solucion.estado === 'propuesta' || solucion.estado === 'aplicada';
        return (
          <Box key={solucion.id} sx={{ display: 'grid', gap: 1, pb: 1.5, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0, pb: 0 } }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <EtiquetaEstadoSolucion estado={solucion.estado} />
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>{nombresTipo[solucion.tipo]}</Typography>
            </Box>
            <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{solucion.descripcion}</Typography>
            {abierta && !consultaCerrada && (
              <Box sx={{ display: 'grid', gap: 1 }}>
                <Button variant="contained" onClick={() => onConfirmar(solucion)}>
                  Confirmar y calificar
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  disabled={cambiar.isPending}
                  onClick={() => cambiar.mutate({ id: solucion.id, estado: 'fallida' })}
                >
                  No funcionó
                </Button>
              </Box>
            )}
          </Box>
        );
      })}
    </Paper>
  );
}
