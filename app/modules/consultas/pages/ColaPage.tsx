import { useState } from 'react';
import { Alert, Tab, Tabs } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { useSesion } from '../../../shared/session/useSesion';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { BotonTomar } from '../components/BotonTomar';
import { TablaConsultas } from '../components/TablaConsultas';
import { useConsultas, type FiltrosConsultas } from '../hooks/useConsultas';
import type { Consulta } from '../types';

export const handle = { titulo: 'Cola de trabajo' };

export function meta() {
  return [{ title: 'Cola de trabajo · Inelco Soporte' }];
}

type Solapa = 'asignadas' | 'espera' | 'cerradas';

const textos: Record<Solapa, string> = {
  asignadas: 'Mis asignadas',
  espera: 'En espera',
  cerradas: 'Cerradas',
};

const vacios: Record<Solapa, string> = {
  asignadas: 'No tenés consultas asignadas.',
  espera: 'No hay consultas esperando a alguien que las tome.',
  cerradas: 'Todavía no cerraste consultas.',
};

// cada solapa es una combinacion de filtros de la misma lista. la API decide ademas cuales puede ver cada persona:
// en espera solo aparecen las que esta persona podria tomar por sus especialidades y permisos
function filtrosDe(solapa: Solapa, empleadoId: string, pagina: number): FiltrosConsultas {
  if (solapa === 'espera') {
    return { page: pagina, estado: 'abierta,en_progreso', empleado_id: 'null', orden: 'fecha_creacion' };
  }
  if (solapa === 'cerradas') {
    return { page: pagina, estado: 'cerrada', empleado_id: empleadoId, orden: '-fecha_cierre' };
  }
  return { page: pagina, estado: 'abierta,en_progreso', empleado_id: empleadoId, orden: '-prioridad_id' };
}

export default function ColaPage() {
  const { sesion, tiene } = useSesion();
  const [solapa, setSolapa] = useState<Solapa>('asignadas');
  const [pagina, setPagina] = useState(0);
  const nombres = useNombresEmpleados();

  const empleadoId = sesion?.empleado_id ?? '';
  // la cola se renueva sola: otra persona puede tomar una consulta mientras esta se mira
  const consultas = useConsultas(filtrosDe(solapa, empleadoId, pagina), 15_000);

  // solo en la solapa de espera se ofrece tomar la consulta, y solo quien es empleado
  let accion = undefined;
  if (solapa === 'espera' && sesion?.empleado_id) {
    const miEmpleadoId = sesion.empleado_id;
    accion = (consulta: Consulta) => <BotonTomar consultaId={consulta.id} empleadoId={miEmpleadoId} />;
  }

  function cambiarSolapa(nueva: Solapa) {
    setSolapa(nueva);
    setPagina(0);
  }

  return (
    <>
      {solapa === 'espera' && !tiene('RESPONDER_CHAT') && <Alert severity="warning" sx={{ mb: 2 }}>
        Podés ver o tomar consultas, pero para responderle al cliente necesitás que quien administra el equipo te habilite esa función.
      </Alert>}
      <Tabs value={solapa} onChange={(_evento, valor) => cambiarSolapa(valor)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        {(Object.keys(textos) as Solapa[]).map((clave) => (
          <Tab key={clave} value={clave} label={textos[clave]} sx={{ textTransform: 'none' }} />
        ))}
      </Tabs>

      {consultas.isPending && <Cargando />}
      {consultas.isError && <ErrorCarga error={consultas.error} reintentar={() => consultas.refetch()} />}
      {consultas.data && consultas.data.consultas.length === 0 && <Vacio texto={vacios[solapa]} />}
      {consultas.data && consultas.data.consultas.length > 0 && (
        <TablaConsultas
          consultas={consultas.data.consultas}
          tecnicos={nombres.data?.porEmpleado}
          conCliente
          conTecnico={false}
          conEspera={solapa === 'espera'}
          accion={accion}
        />
      )}
      <Paginacion datos={consultas.data?.paginacion} onCambio={setPagina} />
    </>
  );
}
