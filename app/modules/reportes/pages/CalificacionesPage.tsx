import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Link as EnlaceMui, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { formatearDia } from '../../../shared/formato';
import { useSesion } from '../../../shared/session/useSesion';
import { NombreCliente } from '../../clientes/components/NombreCliente';
import { useCalificaciones } from '../hooks/useCalificaciones';

export const handle = { titulo: 'Mis calificaciones' };

export function meta() {
  return [{ title: 'Mis calificaciones · Inelco Soporte' }];
}

function Resumen({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
      <Typography color="text.secondary" sx={{ fontSize: 14 }}>{titulo}</Typography>
      <Typography sx={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{valor}</Typography>
    </Paper>
  );
}

export default function CalificacionesPage() {
  const { sesion } = useSesion();
  const [pagina, setPagina] = useState(0);
  const calificaciones = useCalificaciones(sesion?.empleado_id ?? null, pagina);

  if (calificaciones.isPending) {
    return <Cargando />;
  }
  if (calificaciones.isError) {
    return <ErrorCarga error={calificaciones.error} reintentar={() => calificaciones.refetch()} />;
  }

  const { resumen, paginacion } = calificaciones.data;
  let promedio = 'Sin datos';
  if (resumen.promedio !== null) {
    promedio = `${String(resumen.promedio).replace('.', ',')} de 5`;
  }

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <Resumen titulo="Promedio" valor={promedio} />
        <Resumen titulo="Consultas calificadas" valor={`${resumen.calificadas} de ${resumen.cerradas} cerradas`} />
      </Box>

      {resumen.items.length === 0 && <Vacio texto="Todavía no tenés consultas calificadas." />}
      {resumen.items.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Consulta</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Puntaje</TableCell>
                <TableCell>Comentario</TableCell>
                <TableCell>Cerrada</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {resumen.items.map((item) => (
                <TableRow key={item.consulta_id}>
                  <TableCell>
                    <EnlaceMui component={Link} to={`/consultas/${item.consulta_id}`} underline="hover" color="primary.dark" sx={{ fontWeight: 600 }}>
                      {item.consulta_id}
                    </EnlaceMui>
                  </TableCell>
                  <TableCell><NombreCliente clienteId={item.cliente_id} /></TableCell>
                  <TableCell>{item.calificacion_atencion} de 5</TableCell>
                  <TableCell>{item.comentario_calificacion ?? '—'}</TableCell>
                  <TableCell>{formatearDia(item.fecha_cierre)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Paginacion datos={paginacion} onCambio={setPagina} />
    </>
  );
}
