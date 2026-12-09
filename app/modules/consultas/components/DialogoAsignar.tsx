import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useEmpleados } from '../../equipo/hooks/useEmpleados';
import { useAccionConsulta } from '../hooks/useAccionConsulta';
import type { Consulta } from '../types';

// asigna la consulta a un empleado, o la pasa a otro si ya tenia. la API deja el historial con el motivo
export function DialogoAsignar({ consulta, alCerrar }: { consulta: Consulta; alCerrar: () => void }) {
  const [empleadoId, setEmpleadoId] = useState('');
  const [motivo, setMotivo] = useState('');
  // solo se ofrece a quienes estan trabajando: alguien de licencia o dado de baja no atiende
  const empleados = useEmpleados({ estado: 'activo', limit: 100 });
  const asignar = useAccionConsulta(consulta.id, 'PUT', 'asignar-empleado');

  const opciones = (empleados.data?.empleados ?? []).filter((empleado) => empleado.id !== consulta.empleado_id);
  const reasigna = consulta.empleado_id !== null;

  function confirmar() {
    const cuerpo = { empleado_id: empleadoId, motivo: motivo.trim() === '' ? undefined : motivo.trim() };
    asignar.mutate(cuerpo, { onSuccess: alCerrar });
  }

  return (
    <Dialog open onClose={asignar.isPending ? undefined : alCerrar} fullWidth maxWidth="xs" aria-labelledby="titulo-asignar">
      <DialogTitle id="titulo-asignar">{reasigna ? 'Reasignar' : 'Asignar'} la consulta {consulta.id}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
        <TextField
          select
          label="Empleado"
          value={empleadoId}
          onChange={(evento) => setEmpleadoId(evento.target.value)}
          disabled={empleados.isPending}
          helperText={empleados.isError ? 'No se pudo cargar el equipo.' : undefined}
          error={empleados.isError}
        >
          {opciones.map((empleado) => (
            <MenuItem key={empleado.id} value={empleado.id}>{empleado.nombre_completo}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Motivo (opcional)"
          value={motivo}
          onChange={(evento) => setMotivo(evento.target.value)}
          multiline
          minRows={2}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        {asignar.isError && <Alert severity="error">{mensajeDeError(asignar.error)}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={alCerrar} disabled={asignar.isPending}>Cancelar</Button>
        <Button variant="contained" onClick={confirmar} disabled={asignar.isPending || empleadoId === ''}>
          {reasigna ? 'Reasignar' : 'Asignar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
