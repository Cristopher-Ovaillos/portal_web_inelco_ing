import { useState } from 'react';
import { Box, Button, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { useRetardo } from '../../../shared/hooks/useRetardo';
import { DialogoEmpleado } from '../components/DialogoEmpleado';
import { useEmpleados } from '../hooks/useEmpleados';
import { usePermisos } from '../hooks/usePermisos';
import { useEspecialidades } from '../../catalogos/hooks/useCatalogos';
import { estadosEmpleo } from '../schemas';
import type { Empleado } from '../types';

export const handle = { titulo: 'Equipo' };

export function meta() {
  return [{ title: 'Equipo · Inelco Soporte' }];
}

export default function EquipoPage() {
  const [pagina, setPagina] = useState(0);
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState('');
  const [permiso, setPermiso] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const busqueda = useRetardo(texto);
  const permisos = usePermisos();
  const especialidades = useEspecialidades();
  // abierto al dar de alta (objeto vacio) o al editar un empleado de la lista
  const [editando, setEditando] = useState<{ empleado?: Empleado } | null>(null);

  const empleados = useEmpleados({ page: pagina, search: busqueda, estado, permiso, especialidad_id: especialidad });

  // cambiar un filtro vuelve a la primera pagina: la tercera de otra busqueda puede no existir
  function filtrar(cambiar: () => void) {
    cambiar();
    setPagina(0);
  }

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Buscar por nombre o email"
          value={texto}
          onChange={(evento) => filtrar(() => setTexto(evento.target.value))}
          sx={{ flex: 1, minWidth: 220, bgcolor: 'background.paper' }}
          slotProps={{ htmlInput: { 'aria-label': 'Buscar empleados' } }}
        />
        <TextField
          select
          size="small"
          value={estado}
          onChange={(evento) => filtrar(() => setEstado(evento.target.value))}
          sx={{ minWidth: 180, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Estado de empleo' } }}
        >
          <MenuItem value="">Todos los estados</MenuItem>
          {estadosEmpleo.map((item) => (
            <MenuItem key={item.valor} value={item.valor}>{item.texto}</MenuItem>
          ))}
        </TextField>
        <TextField select size="small" value={permiso} onChange={(evento) => filtrar(() => setPermiso(evento.target.value))}
          sx={{ minWidth: 180, bgcolor: 'background.paper' }} slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Filtrar por permiso' } }}>
          <MenuItem value="">Todos los permisos</MenuItem>
          {(permisos.data ?? []).map((item) => <MenuItem key={item.id} value={item.codigo}>{item.descripcion || item.codigo}</MenuItem>)}
        </TextField>
        <TextField select size="small" value={especialidad} onChange={(evento) => filtrar(() => setEspecialidad(evento.target.value))}
          sx={{ minWidth: 180, bgcolor: 'background.paper' }} slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Filtrar por especialidad' } }}>
          <MenuItem value="">Todas las especialidades</MenuItem>
          {(especialidades.data ?? []).map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.nombre}</MenuItem>)}
        </TextField>
        <Button variant="contained" onClick={() => setEditando({})}>Nuevo empleado</Button>
      </Box>

      {empleados.isPending && <Cargando />}
      {empleados.isError && <ErrorCarga error={empleados.error} reintentar={() => empleados.refetch()} />}
      {empleados.data && empleados.data.empleados.length === 0 && <Vacio texto="No hay empleados con esos filtros." />}
      {empleados.data && empleados.data.empleados.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Especialidades</TableCell>
                <TableCell>Permisos</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {empleados.data.empleados.map((empleado) => (
                <TableRow key={empleado.id}>
                  <TableCell>
                    <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{empleado.nombre_completo}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 13 }}>{empleado.email}</Typography>
                  </TableCell>
                  <TableCell>{estadosEmpleo.find((item) => item.valor === empleado.estado)?.texto ?? empleado.estado}</TableCell>
                  <TableCell>{empleado.especialidades.map((especialidad) => especialidad.nombre).join(', ') || '—'}</TableCell>
                  <TableCell sx={{ fontSize: 12, color: 'text.secondary', maxWidth: 260 }}>
                    {empleado.permisos.map((codigo) => permisos.data?.find((item) => item.codigo === codigo)?.descripcion || codigo.replaceAll('_', ' ').toLowerCase()).join(', ') || '—'}
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" color="inherit" onClick={() => setEditando({ empleado })}>Editar</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Paginacion datos={empleados.data?.paginacion} onCambio={setPagina} />

      {editando && <DialogoEmpleado empleado={editando.empleado} alCerrar={() => setEditando(null)} />}
    </>
  );
}
