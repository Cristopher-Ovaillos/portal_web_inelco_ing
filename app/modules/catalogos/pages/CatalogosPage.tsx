import { useState } from 'react';
import { Box, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { useSesion } from '../../../shared/session/useSesion';
import { DialogoNombre } from '../components/DialogoNombre';
import { DialogoTopico } from '../components/DialogoTopico';
import { useEspecialidades, usePrioridades, useTodosLosTopicos } from '../hooks/useCatalogos';
import type { Especialidad, Prioridad, Topico } from '../types';

export const handle = { titulo: 'Catálogos' };

export function meta() {
  return [{ title: 'Catálogos · Inelco Soporte' }];
}

// cual dialogo esta abierto y con que elemento. sin elemento se crea uno nuevo
type Abierto =
  | { catalogo: 'topicos'; elemento?: Topico }
  | { catalogo: 'especialidades'; elemento?: Especialidad }
  | { catalogo: 'prioridades'; elemento?: Prioridad };

function Encabezado({ titulo, onCrear }: { titulo: string; onCrear?: () => void }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 600 }}>{titulo}</Typography>
      {onCrear && <Button size="small" variant="contained" onClick={onCrear}>Crear</Button>}
    </Box>
  );
}

export default function CatalogosPage() {
  const { tiene } = useSesion();
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  const topicos = useTodosLosTopicos();
  const especialidades = useEspecialidades();
  const prioridades = usePrioridades();

  // cada catalogo tiene su propio permiso: se muestra lo que la persona puede cambiar y el resto solo se lee
  const puedeCatalogos = tiene('GESTIONAR_CATALOGOS');
  const puedePrioridades = tiene('GESTIONAR_PRIORIDADES');

  return (
    <Box sx={{ display: 'grid', gap: 4 }}>
      <Box>
        <Encabezado titulo="Tópicos" onCrear={puedeCatalogos ? () => setAbierto({ catalogo: 'topicos' }) : undefined} />
        {topicos.isPending && <Cargando />}
        {topicos.isError && <ErrorCarga error={topicos.error} reintentar={() => topicos.refetch()} />}
        {topicos.data && (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Prioridad</TableCell>
                  <TableCell>Estado</TableCell>
                  {puedeCatalogos && <TableCell />}
                </TableRow>
              </TableHead>
              <TableBody>
                {topicos.data.map((topico) => (
                  <TableRow key={topico.id}>
                    <TableCell>{topico.nombre}</TableCell>
                    <TableCell>{topico.tipo === 'comercial' ? 'Comercial' : 'Técnico'}</TableCell>
                    <TableCell>{topico.prioridad_nombre}</TableCell>
                    <TableCell>{topico.activo ? 'Activo' : 'De baja'}</TableCell>
                    {puedeCatalogos && (
                      <TableCell align="right">
                        <Button size="small" variant="outlined" color="inherit" onClick={() => setAbierto({ catalogo: 'topicos', elemento: topico })}>Editar</Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Box>
          <Encabezado titulo="Especialidades" onCrear={puedeCatalogos ? () => setAbierto({ catalogo: 'especialidades' }) : undefined} />
          {especialidades.isPending && <Cargando />}
          {especialidades.isError && <ErrorCarga error={especialidades.error} reintentar={() => especialidades.refetch()} />}
          {especialidades.data && (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  {especialidades.data.map((especialidad) => (
                    <TableRow key={especialidad.id}>
                      <TableCell>{especialidad.nombre}</TableCell>
                      {puedeCatalogos && (
                        <TableCell align="right">
                          <Button size="small" variant="outlined" color="inherit" onClick={() => setAbierto({ catalogo: 'especialidades', elemento: especialidad })}>Editar</Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>

        <Box>
          <Encabezado titulo="Prioridades" onCrear={puedePrioridades ? () => setAbierto({ catalogo: 'prioridades' }) : undefined} />
          {prioridades.isPending && <Cargando />}
          {prioridades.isError && <ErrorCarga error={prioridades.error} reintentar={() => prioridades.refetch()} />}
          {prioridades.data && (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableBody>
                  {prioridades.data.map((prioridad) => (
                    <TableRow key={prioridad.id}>
                      <TableCell>{prioridad.nombre}</TableCell>
                      {puedePrioridades && (
                        <TableCell align="right">
                          <Button size="small" variant="outlined" color="inherit" onClick={() => setAbierto({ catalogo: 'prioridades', elemento: prioridad })}>Editar</Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>

      {abierto?.catalogo === 'topicos' && <DialogoTopico topico={abierto.elemento} alCerrar={() => setAbierto(null)} />}
      {abierto?.catalogo === 'especialidades' && <DialogoNombre catalogo="especialidades" elemento={abierto.elemento} alCerrar={() => setAbierto(null)} />}
      {abierto?.catalogo === 'prioridades' && <DialogoNombre catalogo="prioridades" elemento={abierto.elemento} alCerrar={() => setAbierto(null)} />}
    </Box>
  );
}
