import { useState } from 'react';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';
import { EtiquetaEstadoSolucion } from '../../../shared/components/Etiqueta';
import { useSesion } from '../../../shared/session/useSesion';
import { useCambiarEstadoSolucion } from '../hooks/useSoluciones';
import { tiposSolucion } from '../schemas';
import type { Solucion } from '../types';
import { DialogoSolucion } from './DialogoSolucion';

interface Props {
  consultaId: number;
  soluciones: Solucion[];
  consultaCerrada: boolean;
  // quien tiene asignada la consulta: solo esa persona propone soluciones
  empleadoAsignado: string | null;
}

// las soluciones vistas por el equipo. el cliente las verifica, asi que el tecnico solo las marca aplicadas o fallidas
export function SolucionesEquipo({ consultaId, soluciones, consultaCerrada, empleadoAsignado }: Props) {
  const { sesion, tiene } = useSesion();
  const cambiar = useCambiarEstadoSolucion();
  // abierto al proponer (objeto vacio) o al editar una solucion existente
  const [editando, setEditando] = useState<{ solucion?: Solucion } | null>(null);

  if (!sesion || !tiene('GESTIONAR_SOLUCIONES')) {
    return null;
  }
  const esElAsignado = empleadoAsignado !== null && empleadoAsignado === sesion.empleado_id;
  const puedeProponer = esElAsignado && !consultaCerrada;

  if (soluciones.length === 0 && !puedeProponer) {
    return null;
  }

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-soluciones" sx={{ p: 2, display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Typography id="titulo-soluciones" component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>Soluciones</Typography>
        {puedeProponer && (
          <Button size="small" variant="outlined" onClick={() => setEditando({})}>Proponer una solución</Button>
        )}
      </Box>
      {cambiar.isError && <Alert severity="error">{mensajeDeError(cambiar.error)}</Alert>}
      {soluciones.length === 0 && <Typography color="text.secondary" sx={{ fontSize: 14 }}>Todavía no hay soluciones propuestas.</Typography>}
      {soluciones.map((solucion) => {
        const tipo = tiposSolucion.find((item) => item.valor === solucion.tipo)?.texto ?? solucion.tipo;
        const esMia = solucion.empleado_id !== null && solucion.empleado_id === sesion.empleado_id;
        const sinResolver = solucion.estado === 'propuesta' || solucion.estado === 'aplicada';
        return (
          <Box key={solucion.id} sx={{ display: 'grid', gap: 1, pb: 1.5, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0, pb: 0 } }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <EtiquetaEstadoSolucion estado={solucion.estado} />
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>{tipo}</Typography>
            </Box>
            <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{solucion.descripcion}</Typography>
            {esMia && sinResolver && !consultaCerrada && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {solucion.estado === 'propuesta' && (
                  <>
                    <Button size="small" variant="outlined" color="inherit" onClick={() => setEditando({ solucion })}>Editar</Button>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={cambiar.isPending}
                      onClick={() => cambiar.mutate({ id: solucion.id, estado: 'aplicada' })}
                    >
                      Marcar como aplicada
                    </Button>
                  </>
                )}
                <Button
                  size="small"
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
      {editando && <DialogoSolucion consultaId={consultaId} solucion={editando.solucion} alCerrar={() => setEditando(null)} />}
    </Paper>
  );
}
