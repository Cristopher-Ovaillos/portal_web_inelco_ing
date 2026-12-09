import { useState } from 'react';
import { Alert, Button, Paper, Typography } from '@mui/material';
import { Confirmacion } from '../../../shared/components/Confirmacion';
import { mensajeDeError } from '../../../shared/components/Estados';
import { useSesion } from '../../../shared/session/useSesion';
import { useAccionConsulta } from '../hooks/useAccionConsulta';
import type { ConsultaDetalle } from '../types';

// lo que el equipo hace con una consulta. cada boton vale solo en cierto estado y para cierta persona:
// la API es la que decide, pero mostrar un boton de mas lleva a un 403 o un 409
export function AccionesEquipo({ consulta }: { consulta: ConsultaDetalle }) {
  const { sesion, tiene } = useSesion();
  const [confirmando, setConfirmando] = useState<'cerrar' | 'derivar' | null>(null);

  const tomar = useAccionConsulta(consulta.id, 'PUT', 'asignar-empleado');
  const cambiarEstado = useAccionConsulta(consulta.id, 'PUT', 'cambiar-estado');
  const cerrar = useAccionConsulta(consulta.id, 'POST', 'cerrar');
  const derivar = useAccionConsulta(consulta.id, 'PATCH', 'derivar-a-ventas');
  const marcarFrecuente = useAccionConsulta(consulta.id, 'PATCH', 'marcar-frecuente');

  if (!sesion) {
    return null;
  }

  const activa = consulta.estado !== 'cerrada';
  const libre = consulta.empleado_id === null;
  const esMia = consulta.empleado_id !== null && consulta.empleado_id === sesion.empleado_id;
  // quien tiene permiso de reasignar puede gestionar consultas de otras personas
  const puedeGestionar = esMia || tiene('REASIGNAR_CONSULTAS');

  const puedeTomar = activa && libre && sesion.empleado_id !== null;
  const puedeAtender = activa && !libre && puedeGestionar;
  const puedeDerivar = puedeAtender && consulta.tipo === 'comercial' && consulta.derivada_a_ventas !== true && tiene('ATENDER_COMERCIAL');
  // marcar una consulta como frecuente sirve para armar la base de soluciones: vale tambien con la consulta cerrada
  const puedeMarcar = tiene('GESTIONAR_SOLUCIONES');

  if (!puedeTomar && !puedeAtender && !puedeMarcar) {
    return null;
  }

  let nuevoEstado: 'abierta' | 'en_progreso' = 'en_progreso';
  let textoEstado = 'Pasar a en progreso';
  if (consulta.estado === 'en_progreso') {
    nuevoEstado = 'abierta';
    textoEstado = 'Volver a abierta';
  }
  let textoFrecuente = 'Marcar como frecuente';
  if (consulta.es_frecuente) {
    textoFrecuente = 'Quitar de frecuentes';
  }

  function confirmar() {
    const accion = confirmando === 'cerrar' ? cerrar : derivar;
    accion.mutate(undefined, { onSuccess: () => setConfirmando(null) });
  }

  let errorConfirmacion: string | null = null;
  if (confirmando === 'cerrar' && cerrar.isError) {
    errorConfirmacion = mensajeDeError(cerrar.error);
  }
  // si el CRM no responde la API contesta 502 y la consulta no queda marcada: se puede reintentar
  if (confirmando === 'derivar' && derivar.isError) {
    errorConfirmacion = mensajeDeError(derivar.error);
  }

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-gestion" sx={{ p: 2, display: 'grid', gap: 1.5 }}>
      <Typography id="titulo-gestion" component="h2" sx={{ fontSize: 16, fontWeight: 600 }}>Gestión</Typography>
      {puedeTomar && !tiene('RESPONDER_CHAT') && <Alert severity="warning">Podés tomar la consulta, pero para responderle al cliente necesitás que quien administra el equipo te habilite esa función.</Alert>}
      {/* si otra persona la tomo primero la API responde 409 y el mensaje lo dice */}
      {tomar.isError && <Alert severity="error">{mensajeDeError(tomar.error)}</Alert>}
      {cambiarEstado.isError && <Alert severity="error">{mensajeDeError(cambiarEstado.error)}</Alert>}
      {marcarFrecuente.isError && <Alert severity="error">{mensajeDeError(marcarFrecuente.error)}</Alert>}
      {puedeTomar && (
        <Button variant="contained" disabled={tomar.isPending} onClick={() => tomar.mutate({ empleado_id: sesion.empleado_id })}>
          Tomar la consulta
        </Button>
      )}
      {puedeAtender && (
        <>
          <Button variant="outlined" disabled={cambiarEstado.isPending} onClick={() => cambiarEstado.mutate({ estado: nuevoEstado })}>
            {textoEstado}
          </Button>
          {puedeDerivar && (
            <Button variant="outlined" onClick={() => setConfirmando('derivar')}>Derivar a ventas</Button>
          )}
          <Button variant="outlined" color="inherit" onClick={() => setConfirmando('cerrar')}>Cerrar la consulta</Button>
        </>
      )}
      {puedeMarcar && (
        <Button
          variant="outlined"
          color="inherit"
          disabled={marcarFrecuente.isPending}
          onClick={() => marcarFrecuente.mutate({ es_frecuente: !consulta.es_frecuente })}
        >
          {textoFrecuente}
        </Button>
      )}
      {confirmando === 'cerrar' && (
        <Confirmacion
          titulo="Cerrar la consulta"
          texto="La consulta se cierra sin calificación. El cliente todavía puede reabrirla si la falla sigue."
          textoBoton="Cerrar"
          pendiente={cerrar.isPending}
          error={errorConfirmacion}
          alConfirmar={confirmar}
          alCancelar={() => setConfirmando(null)}
        />
      )}
      {confirmando === 'derivar' && (
        <Confirmacion
          titulo="Derivar a ventas"
          texto="Los datos de la consulta se envían al equipo de ventas y la consulta se cierra en soporte."
          textoBoton="Derivar"
          pendiente={derivar.isPending}
          error={errorConfirmacion}
          alConfirmar={confirmar}
          alCancelar={() => setConfirmando(null)}
        />
      )}
    </Paper>
  );
}
