import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { usePrioridades } from '../../catalogos/hooks/useCatalogos';
import { useAccionConsulta } from '../hooks/useAccionConsulta';
import type { Consulta } from '../types';

// el topico trae una prioridad por defecto; quien reparte puede subirla o bajarla para una consulta concreta
export function DialogoPrioridad({ consulta, alCerrar }: { consulta: Consulta; alCerrar: () => void }) {
  const [prioridadId, setPrioridadId] = useState(String(consulta.prioridad_id));
  const prioridades = usePrioridades();
  const cambiar = useAccionConsulta(consulta.id, 'PUT', 'cambiar-prioridad');

  function confirmar() {
    cambiar.mutate({ prioridad_id: Number(prioridadId) }, { onSuccess: alCerrar });
  }

  return (
    <Dialog open onClose={cambiar.isPending ? undefined : alCerrar} fullWidth maxWidth="xs" aria-labelledby="titulo-prioridad">
      <DialogTitle id="titulo-prioridad">Prioridad de la consulta {consulta.id}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
        <TextField select label="Prioridad" value={prioridadId} onChange={(evento) => setPrioridadId(evento.target.value)} disabled={prioridades.isPending}>
          {(prioridades.data ?? []).map((prioridad) => (
            <MenuItem key={prioridad.id} value={String(prioridad.id)}>{prioridad.nombre}</MenuItem>
          ))}
        </TextField>
        {cambiar.isError && <Alert severity="error">{mensajeDeError(cambiar.error)}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={alCerrar} disabled={cambiar.isPending}>Cancelar</Button>
        <Button variant="contained" onClick={confirmar} disabled={cambiar.isPending || prioridadId === String(consulta.prioridad_id)}>
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
