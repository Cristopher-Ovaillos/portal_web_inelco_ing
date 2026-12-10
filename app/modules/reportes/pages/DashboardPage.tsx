import { useState } from 'react';
import { Alert, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { formatearDia, formatearMinutos } from '../../../shared/formato';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { useMetricas } from '../hooks/useMetricas';

export const handle = { titulo: 'Dashboard' };

export function meta() {
  return [{ title: 'Dashboard · Inelco Soporte' }];
}

// AAAA-MM-DD en hora local: toISOString usaria la hora UTC y cerca de la medianoche daria el dia de al lado
function aTexto(fecha: Date) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function Indicador({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography color="text.secondary" sx={{ fontSize: 14, mb: 0.5 }}>{titulo}</Typography>
      <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: 38, fontWeight: 700, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{valor}</Typography>
    </Paper>
  );
}

function Tabla({ titulo, columnas, filas }: { titulo: string; columnas: string[]; filas: string[][] }) {
  return (
    <Box>
      <Typography component="h2" sx={{ fontSize: 16, fontWeight: 600, mb: 1 }}>{titulo}</Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              {columnas.map((columna) => <TableCell key={columna}>{columna}</TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            {filas.length === 0 && (
              <TableRow><TableCell colSpan={columnas.length} sx={{ color: 'text.secondary' }}>Sin datos en el período.</TableCell></TableRow>
            )}
            {filas.map((fila) => (
              <TableRow key={fila[0]}>
                {fila.map((celda, posicion) => <TableCell key={posicion}>{celda}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default function DashboardPage() {
  // por defecto los ultimos 30 dias, contando hoy
  const hoy = new Date();
  const haceUnMes = new Date();
  haceUnMes.setDate(hoy.getDate() - 29);
  const [desde, setDesde] = useState(aTexto(haceUnMes));
  const [hasta, setHasta] = useState(aTexto(hoy));

  const metricas = useMetricas(desde, hasta);
  const nombres = useNombresEmpleados();

  const rangoInvalido = desde === '' || hasta === '' || desde > hasta;

  let contenido = null;
  if (rangoInvalido) {
    contenido = <Alert severity="warning">Elegí un rango de fechas donde la fecha inicial no sea posterior a la final.</Alert>;
  } else if (metricas.isPending) {
    contenido = <Cargando />;
  } else if (metricas.isError) {
    contenido = <ErrorCarga error={metricas.error} reintentar={() => metricas.refetch()} />;
  } else if (metricas.data) {
    const datos = metricas.data;
    let tiempo = 'Sin datos';
    if (datos.tiempo_promedio_resolucion_min !== null) {
      tiempo = formatearMinutos(datos.tiempo_promedio_resolucion_min);
    }
    let satisfaccion = 'Sin datos';
    if (datos.satisfaccion_promedio !== null) {
      satisfaccion = `${String(datos.satisfaccion_promedio).replace('.', ',')} de 5`;
    }
    contenido = (
      <Box sx={{ display: 'grid', gap: 3 }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
          <Indicador titulo="Consultas creadas" valor={String(datos.total_consultas)} />
          <Indicador titulo="Consultas resueltas" valor={String(datos.resueltas)} />
          <Indicador titulo="Tiempo medio de resolución" valor={tiempo} />
          <Indicador titulo="Reabiertas" valor={`${String(datos.tasa_reapertura_pct).replace('.', ',')} %`} />
          <Indicador titulo="Resueltas sin técnico" valor={`${String(datos.autogestion_pct).replace('.', ',')} %`} />
          <Indicador titulo="Satisfacción" valor={satisfaccion} />
        </Box>
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
          <Tabla
            titulo="Consultas por tópico"
            columnas={['Tópico', 'Consultas']}
            filas={datos.por_topico.map((fila) => [fila.topico_nombre, String(fila.total)])}
          />
          <Tabla
            titulo="Carga actual por técnico"
            columnas={['Técnico', 'Abiertas', 'En progreso']}
            filas={datos.carga_por_empleado.map((fila) => [
              nombres.data?.porEmpleado[fila.empleado_id] ?? 'Otra persona',
              String(fila.abiertas),
              String(fila.en_progreso),
            ])}
          />
        </Box>
        <Tabla
          titulo="Resueltas por día"
          columnas={['Día', 'Resueltas']}
          filas={datos.resueltas_por_dia.map((fila) => [formatearDia(fila.fecha), String(fila.total)])}
        />
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 3 }}>
        <TextField
          size="small"
          type="date"
          label="Desde"
          value={desde}
          onChange={(evento) => setDesde(evento.target.value)}
          sx={{ bgcolor: 'background.paper' }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          size="small"
          type="date"
          label="Hasta"
          value={hasta}
          onChange={(evento) => setHasta(evento.target.value)}
          sx={{ bgcolor: 'background.paper' }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Box>
      {contenido}
    </>
  );
}
