import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useParams } from 'react-router';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { EtiquetaEstado, EtiquetaPrioridad } from '../../../shared/components/Etiqueta';
import { useSesion } from '../../../shared/session/useSesion';
import { SalaChat } from '../../chat/components/SalaChat';
import { DatosCliente } from '../../clientes/components/DatosCliente';
import { useCliente } from '../../clientes/hooks/useCliente';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { SolucionesEquipo } from '../../soluciones/components/SolucionesEquipo';
import { PanelSoluciones } from '../../soluciones/components/PanelSoluciones';
import { crearAutorDe } from '../autorMensaje';
import { AccionesCliente } from '../components/AccionesCliente';
import { AccionesEquipo } from '../components/AccionesEquipo';
import { DialogoCalificar } from '../components/DialogoCalificar';
import { HistorialConsulta } from '../components/HistorialConsulta';
import { InformacionConsulta } from '../components/InformacionConsulta';
import { useConsulta } from '../hooks/useConsulta';

export const handle = { titulo: 'Detalle de consulta' };

export function meta() {
  return [{ title: 'Consulta · Inelco Soporte' }];
}

// la misma pantalla la usan el cliente y el equipo: cambian las acciones que ofrece, no los datos
export default function DetalleConsultaPage() {
  const { id } = useParams();
  const consultaId = Number(id);
  const { sesion, tiene } = useSesion();
  const consulta = useConsulta(consultaId);
  const nombres = useNombresEmpleados();
  // el equipo ve quien consulto; el cliente no necesita pedir su propia ficha
  let clienteId: string | null = null;
  if (sesion?.tipo === 'empleado' && consulta.data) {
    clienteId = consulta.data.cliente_id;
  }
  const cliente = useCliente(clienteId);
  // abierto cuando el cliente confirma una solucion o califica; solucionId dice cual confirma
  const [calificando, setCalificando] = useState<{ solucionId?: number } | null>(null);

  if (consulta.isPending) {
    return <Cargando />;
  }
  if (consulta.isError) {
    return <ErrorCarga error={consulta.error} reintentar={() => consulta.refetch()} />;
  }
  if (!sesion) {
    return null;
  }

  const datos = consulta.data;
  const esCliente = sesion.tipo === 'cliente';
  let tecnico: string | undefined = undefined;
  if (datos.empleado_id) {
    tecnico = nombres.data?.porEmpleado[datos.empleado_id];
  }

  let sinEscribir: string | undefined = undefined;
  if (datos.estado === 'cerrada') {
    sinEscribir = 'La consulta está cerrada.';
  } else if (!esCliente && !tiene('RESPONDER_CHAT')) {
    sinEscribir = 'No tenés habilitada la respuesta a clientes. Pedile acceso a quien administra el equipo.';
  }

  let nombreDelCliente = 'Cliente';
  if (cliente.data) {
    nombreDelCliente = cliente.data.razon_social;
  } else if (datos.guest_nombre) {
    nombreDelCliente = datos.guest_nombre;
  }

  let detalleChat = 'Sin técnico asignado';
  if (tecnico) {
    detalleChat = tecnico;
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700 }}>
          Consulta {datos.id} · {datos.topico_nombre}
        </Typography>
        <EtiquetaPrioridad nombre={datos.prioridad_nombre} />
        <EtiquetaEstado estado={datos.estado} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 300px' }, gap: 2, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2, minWidth: 0 }}>
          <SalaChat
            consultaId={datos.id}
            consultaAbierta={datos.estado !== 'cerrada'}
            autorDe={crearAutorDe(sesion.usuario_id, nombres.data?.porUsuario ?? {}, nombreDelCliente)}
            sinEscribir={sinEscribir}
            detalle={detalleChat}
          />
          {!esCliente && (
            <SolucionesEquipo
              consultaId={datos.id}
              soluciones={datos.soluciones}
              consultaCerrada={datos.estado === 'cerrada'}
              empleadoAsignado={datos.empleado_id}
            />
          )}
        </Box>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {esCliente && <AccionesCliente consulta={datos} onCalificar={() => setCalificando({})} />}
          {esCliente && (
            <PanelSoluciones
              soluciones={datos.soluciones}
              consultaCerrada={datos.estado === 'cerrada'}
              onConfirmar={(solucion) => setCalificando({ solucionId: solucion.id })}
            />
          )}
          {!esCliente && <AccionesEquipo consulta={datos} />}
          {!esCliente && (
            <DatosCliente
              clienteId={datos.cliente_id}
              invitado={{ nombre: datos.guest_nombre, email: datos.guest_email, telefono: datos.guest_telefono }}
            />
          )}
          <InformacionConsulta consulta={datos} tecnico={tecnico} />
          {!esCliente && (
            <HistorialConsulta
              consultaId={datos.id}
              porEmpleado={nombres.data?.porEmpleado ?? {}}
              porUsuario={nombres.data?.porUsuario ?? {}}
              nombreDelCliente={nombreDelCliente}
            />
          )}
        </Box>
      </Box>
      {calificando && <DialogoCalificar consulta={datos} solucionId={calificando.solucionId} alCerrar={() => setCalificando(null)} />}
    </>
  );
}
