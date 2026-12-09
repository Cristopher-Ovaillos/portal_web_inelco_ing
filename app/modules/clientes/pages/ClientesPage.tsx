import { useState } from 'react';
import { Box, Button, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Cargando, ErrorCarga, Vacio, mensajeDeError } from '../../../shared/components/Estados';
import { Confirmacion } from '../../../shared/components/Confirmacion';
import { Paginacion } from '../../../shared/components/Paginacion';
import { useRetardo } from '../../../shared/hooks/useRetardo';
import { DialogoCliente } from '../components/DialogoCliente';
import { useCambiarActivo, useClientes } from '../hooks/useClientes';
import type { Cliente } from '../types';

export const handle = { titulo: 'Clientes' };

export function meta() {
  return [{ title: 'Clientes · Inelco Soporte' }];
}

export default function ClientesPage() {
  const [pagina, setPagina] = useState(0);
  const [texto, setTexto] = useState('');
  const [activo, setActivo] = useState('');
  const busqueda = useRetardo(texto);
  // abierto al dar de alta (objeto vacio) o al editar un cliente de la lista
  const [editando, setEditando] = useState<{ cliente?: Cliente } | null>(null);
  const [cambiando, setCambiando] = useState<Cliente | null>(null);

  const clientes = useClientes({ page: pagina, search: busqueda, activo: activo === '' ? undefined : activo === 'si' });
  const cambiarActivo = useCambiarActivo();

  // cambiar un filtro vuelve a la primera pagina: la tercera de otra busqueda puede no existir
  function filtrar(cambiar: () => void) {
    cambiar();
    setPagina(0);
  }

  function confirmarCambio() {
    if (cambiando) {
      cambiarActivo.mutate({ usuarioId: cambiando.usuario_id, activo: !cambiando.activo }, { onSuccess: () => setCambiando(null) });
    }
  }

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Buscar por razón social, nombre o email"
          value={texto}
          onChange={(evento) => filtrar(() => setTexto(evento.target.value))}
          sx={{ flex: 1, minWidth: 220, bgcolor: 'background.paper' }}
          slotProps={{ htmlInput: { 'aria-label': 'Buscar clientes' } }}
        />
        <TextField
          select
          size="small"
          value={activo}
          onChange={(evento) => filtrar(() => setActivo(evento.target.value))}
          sx={{ minWidth: 160, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Estado de la cuenta' } }}
        >
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="si">Activos</MenuItem>
          <MenuItem value="no">De baja</MenuItem>
        </TextField>
        <Button variant="contained" onClick={() => setEditando({})}>Nuevo cliente</Button>
      </Box>

      {clientes.isPending && <Cargando />}
      {clientes.isError && <ErrorCarga error={clientes.error} reintentar={() => clientes.refetch()} />}
      {clientes.data && clientes.data.clientes.length === 0 && <Vacio texto="No hay clientes con esos filtros." />}
      {clientes.data && clientes.data.clientes.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Razón social</TableCell>
                <TableCell>Contacto</TableCell>
                <TableCell>Cuenta</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {clientes.data.clientes.map((cliente) => (
                <TableRow key={cliente.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{cliente.razon_social}</TableCell>
                  <TableCell>
                    <Typography sx={{ fontSize: 14 }}>{cliente.nombre_completo}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 13 }}>{cliente.email}</Typography>
                  </TableCell>
                  <TableCell>{cliente.activo ? 'Activa' : 'De baja'}</TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <Button size="small" variant="outlined" color="inherit" onClick={() => setEditando({ cliente })}>Editar</Button>
                      <Button size="small" variant="outlined" color="inherit" onClick={() => setCambiando(cliente)}>
                        {cliente.activo ? 'Dar de baja' : 'Reactivar'}
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Paginacion datos={clientes.data?.paginacion} onCambio={setPagina} />

      {editando && <DialogoCliente cliente={editando.cliente} alCerrar={() => setEditando(null)} />}
      {cambiando && (
        <Confirmacion
          titulo={cambiando.activo ? 'Dar de baja la cuenta' : 'Reactivar la cuenta'}
          texto={
            cambiando.activo
              ? `${cambiando.razon_social} deja de poder iniciar sesión. Sus consultas se conservan.`
              : `${cambiando.razon_social} vuelve a poder iniciar sesión.`
          }
          textoBoton={cambiando.activo ? 'Dar de baja' : 'Reactivar'}
          pendiente={cambiarActivo.isPending}
          error={cambiarActivo.isError ? mensajeDeError(cambiarActivo.error) : null}
          alConfirmar={confirmarCambio}
          alCancelar={() => setCambiando(null)}
        />
      )}
    </>
  );
}
