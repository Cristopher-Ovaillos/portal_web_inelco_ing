import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Button, MenuItem, TextField } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { useRetardo } from '../../../shared/hooks/useRetardo';
import { usePrioridades } from '../../catalogos/hooks/useCatalogos';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { TarjetaConsulta } from '../components/TarjetaConsulta';
import { useConsultas } from '../hooks/useConsultas';

export const handle = { titulo: 'Mis consultas' };

export function meta() {
  return [{ title: 'Mis consultas · Inelco Soporte' }];
}

export default function MisConsultasPage() {
  const [pagina, setPagina] = useState(0);
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState('');
  const [prioridad, setPrioridad] = useState('');
  const busqueda = useRetardo(texto);

  // los filtros viajan a la API: filtrar en el navegador solo veria la pagina que ya llego
  const consultas = useConsultas({ page: pagina, estado: estado, prioridad_id: prioridad, search: busqueda });
  const prioridades = usePrioridades();
  const nombres = useNombresEmpleados();

  const hayFiltros = texto !== '' || estado !== '' || prioridad !== '';

  // cambiar un filtro vuelve a la primera pagina: la tercera de otra busqueda puede no existir
  function filtrar(cambiar: () => void) {
    cambiar();
    setPagina(0);
  }

  function limpiar() {
    setTexto('');
    setEstado('');
    setPrioridad('');
    setPagina(0);
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Box sx={{ color: 'text.secondary', fontSize: 14 }}>Seguí tus casos y continuá la conversación desde cada consulta.</Box>
        <Button variant="contained" component={Link} to="/consultas/nueva">Nueva consulta</Button>
      </Box>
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
          <MenuItem value="">Todos los estados</MenuItem>
          <MenuItem value="abierta">Abierta</MenuItem>
          <MenuItem value="en_progreso">En progreso</MenuItem>
          <MenuItem value="cerrada">Cerrada</MenuItem>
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

      {consultas.isPending && <Cargando />}
      {consultas.isError && <ErrorCarga error={consultas.error} reintentar={() => consultas.refetch()} />}
      {consultas.data && consultas.data.consultas.length === 0 && (
        hayFiltros ? (
          <Vacio texto="No hay consultas con esos filtros.">
            <Button onClick={limpiar}>Quitar filtros</Button>
          </Vacio>
        ) : (
          <Vacio texto="Todavía no tenés consultas.">
            <Button variant="contained" component={Link} to="/consultas/nueva">Crear la primera</Button>
          </Vacio>
        )
      )}
      {consultas.data && consultas.data.consultas.length > 0 && (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {consultas.data.consultas.map((consulta) => (
            <TarjetaConsulta key={consulta.id} consulta={consulta} tecnico={consulta.empleado_id ? nombres.data?.porEmpleado[consulta.empleado_id] : undefined} />
          ))}
        </Box>
      )}
      <Paginacion datos={consultas.data?.paginacion} onCambio={setPagina} />
    </>
  );
}
