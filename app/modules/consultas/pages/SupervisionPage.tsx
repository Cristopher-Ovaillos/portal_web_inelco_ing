import { useState } from 'react';
import { Box, Button, MenuItem, TextField, Typography } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { useRetardo } from '../../../shared/hooks/useRetardo';
import { useSesion } from '../../../shared/session/useSesion';
import { usePrioridades } from '../../catalogos/hooks/useCatalogos';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { DialogoAsignar } from '../components/DialogoAsignar';
import { DialogoPrioridad } from '../components/DialogoPrioridad';
import { TablaConsultas } from '../components/TablaConsultas';
import { useConsultas } from '../hooks/useConsultas';
import type { Consulta } from '../types';

export const handle = { titulo: 'Todas las consultas' };

export function meta() {
  return [{ title: 'Todas las consultas · Inelco Soporte' }];
}

export default function SupervisionPage() {
  const { tiene } = useSesion();
  const [pagina, setPagina] = useState(0);
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState('');
  const [prioridad, setPrioridad] = useState('');
  const busqueda = useRetardo(texto);
  const [asignando, setAsignando] = useState<Consulta | null>(null);
  const [cambiandoPrioridad, setCambiandoPrioridad] = useState<Consulta | null>(null);

  const nombres = useNombresEmpleados();
  const prioridades = usePrioridades();
  // las que nadie tomo van aparte y arriba: son las que piden una decision
  const sinAsignar = useConsultas({ empleado_id: 'null', estado: 'abierta,en_progreso', orden: 'fecha_creacion', limit: 10 }, 15_000);
  const todas = useConsultas(
    { page: pagina, estado: estado === '' ? 'abierta,en_progreso' : estado, prioridad_id: prioridad, search: busqueda },
    15_000,
  );

  // repartir consultas es de quien tiene este permiso; el resto solo las mira
  const puedeRepartir = tiene('REASIGNAR_CONSULTAS');

  // cambiar un filtro vuelve a la primera pagina: la tercera de otra busqueda puede no existir
  function filtrar(cambiar: () => void) {
    cambiar();
    setPagina(0);
  }

  let accionesSinAsignar = undefined;
  let accionesTodas = undefined;
  if (puedeRepartir) {
    accionesSinAsignar = (consulta: Consulta) => (
      <Button size="small" variant="contained" onClick={() => setAsignando(consulta)}>Asignar</Button>
    );
    accionesTodas = (consulta: Consulta) => (
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Button size="small" variant="outlined" onClick={() => setAsignando(consulta)}>
          {consulta.empleado_id ? 'Reasignar' : 'Asignar'}
        </Button>
        <Button size="small" variant="outlined" color="inherit" onClick={() => setCambiandoPrioridad(consulta)}>Prioridad</Button>
      </Box>
    );
  }

  return (
    <>
      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 600, mb: 1 }}>Sin asignar</Typography>
      {sinAsignar.isPending && <Cargando />}
      {sinAsignar.isError && <ErrorCarga error={sinAsignar.error} reintentar={() => sinAsignar.refetch()} />}
      {sinAsignar.data && sinAsignar.data.consultas.length === 0 && <Vacio texto="No hay consultas esperando a alguien." />}
      {sinAsignar.data && sinAsignar.data.consultas.length > 0 && (
        <TablaConsultas consultas={sinAsignar.data.consultas} conCliente conTecnico={false} conEspera accion={accionesSinAsignar} />
      )}

      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 600, mt: 4, mb: 1 }}>Consultas</Typography>
      <Box role="search" sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Buscar por descripción"
          value={texto}
          onChange={(evento) => filtrar(() => setTexto(evento.target.value))}
          sx={{ flex: 1, minWidth: 220, bgcolor: 'background.paper' }}
          slotProps={{ htmlInput: { 'aria-label': 'Buscar consultas' } }}
        />
        <TextField
          select
          size="small"
          value={estado}
          onChange={(evento) => filtrar(() => setEstado(evento.target.value))}
          sx={{ minWidth: 180, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Estado' } }}
        >
          <MenuItem value="">Activas</MenuItem>
          <MenuItem value="abierta">Abiertas</MenuItem>
          <MenuItem value="en_progreso">En progreso</MenuItem>
          <MenuItem value="cerrada">Cerradas</MenuItem>
        </TextField>
        <TextField
          select
          size="small"
          value={prioridad}
          onChange={(evento) => filtrar(() => setPrioridad(evento.target.value))}
          sx={{ minWidth: 200, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Prioridad' } }}
        >
          <MenuItem value="">Todas las prioridades</MenuItem>
          {(prioridades.data ?? []).map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.nombre}</MenuItem>
          ))}
        </TextField>
      </Box>

      {todas.isPending && <Cargando />}
      {todas.isError && <ErrorCarga error={todas.error} reintentar={() => todas.refetch()} />}
      {todas.data && todas.data.consultas.length === 0 && <Vacio texto="No hay consultas con esos filtros." />}
      {todas.data && todas.data.consultas.length > 0 && (
        <TablaConsultas consultas={todas.data.consultas} tecnicos={nombres.data?.porEmpleado} conCliente accion={accionesTodas} />
      )}
      <Paginacion datos={todas.data?.paginacion} onCambio={setPagina} />

      {asignando && <DialogoAsignar consulta={asignando} alCerrar={() => setAsignando(null)} />}
      {cambiandoPrioridad && <DialogoPrioridad consulta={cambiandoPrioridad} alCerrar={() => setCambiandoPrioridad(null)} />}
    </>
  );
}
