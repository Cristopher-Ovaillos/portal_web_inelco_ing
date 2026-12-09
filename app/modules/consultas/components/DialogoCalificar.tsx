import { useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Rating, TextField, Typography } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useCambiarEstadoSolucion } from '../../soluciones/hooks/useSoluciones';
import { useAccionConsulta } from '../hooks/useAccionConsulta';
import type { ConsultaDetalle } from '../types';

interface Props {
  consulta: ConsultaDetalle;
  // la solucion que el cliente confirma. sin ella se califica una consulta que ya esta cerrada
  solucionId?: number;
  alCerrar: () => void;
}

export function DialogoCalificar({ consulta, solucionId, alCerrar }: Props) {
  const [puntaje, setPuntaje] = useState<number | null>(null);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const verificar = useCambiarEstadoSolucion();
  const cerrar = useAccionConsulta(consulta.id, 'POST', 'cerrar');
  const calificar = useAccionConsulta(consulta.id, 'POST', 'calificar');

  async function confirmar() {
    if (puntaje === null) {
      setError('Elegí un puntaje de 1 a 5.');
      return;
    }
    setEnviando(true);
    setError(null);
    const cuerpo = {
      calificacion_atencion: puntaje,
      comentario_calificacion: comentario.trim() === '' ? undefined : comentario.trim(),
    };
    try {
      if (consulta.estado === 'cerrada') {
        await calificar.mutateAsync(cuerpo);
      } else {
        // son dos pedidos y no hay forma de que salgan juntos. si el segundo falla, la solucion queda verificada
        // y la consulta abierta: al reintentar se busca la solucion en los datos ya actualizados y no se verifica dos veces
        const solucion = consulta.soluciones.find((item) => item.id === solucionId);
        if (solucion && solucion.estado !== 'verificada') {
          await verificar.mutateAsync({ id: solucion.id, estado: 'verificada' });
        }
        await cerrar.mutateAsync(cuerpo);
      }
      alCerrar();
    } catch (fallo) {
      setError(mensajeDeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  const cierra = consulta.estado !== 'cerrada';

  return (
    <Dialog open onClose={enviando ? undefined : alCerrar} fullWidth maxWidth="xs" aria-labelledby="titulo-calificar">
      <DialogTitle id="titulo-calificar">{cierra ? 'Confirmar la solución' : 'Calificar la atención'}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        {cierra && <Typography>Al confirmar, la consulta se cierra. Si la falla vuelve, podés reabrirla.</Typography>}
        <Box>
          <Typography component="legend" sx={{ fontSize: 14, fontWeight: 600, mb: 0.5 }}>¿Cómo fue la atención?</Typography>
          <Rating name="puntaje" size="large" value={puntaje} onChange={(_evento, valor) => setPuntaje(valor)} />
        </Box>
        <TextField
          label="Comentario (opcional)"
          multiline
          minRows={3}
          value={comentario}
          onChange={(evento) => setComentario(evento.target.value)}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={alCerrar} disabled={enviando}>Cancelar</Button>
        <Button variant="contained" onClick={confirmar} disabled={enviando}>
          {cierra ? 'Confirmar y cerrar' : 'Calificar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
