import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Button, Link as EnlaceMui, Paper, Tab, Tabs, Typography } from '@mui/material';
import { Confirmacion } from '../../../shared/components/Confirmacion';
import { Cargando, ErrorCarga, Vacio, mensajeDeError } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { formatearDia } from '../../../shared/formato';
import { useNombresEmpleados } from '../../equipo/hooks/useNombresEmpleados';
import { useHacerPublica, useListaSoluciones } from '../hooks/useSoluciones';
import { tiposSolucion } from '../schemas';
import type { Solucion } from '../types';

export const handle = { titulo: 'Soluciones' };

export function meta() {
  return [{ title: 'Soluciones · Inelco Soporte' }];
}

export default function SolucionesPage() {
  // por aprobar son las verificadas por el cliente que todavia no son publicas
  const [publicas, setPublicas] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [eligiendo, setEligiendo] = useState<Solucion | null>(null);
  const soluciones = useListaSoluciones(publicas, pagina);
  const cambiar = useHacerPublica();
  const nombres = useNombresEmpleados();

  function cambiarSolapa(esPublica: boolean) {
    setPublicas(esPublica);
    setPagina(0);
  }

  function confirmar() {
    if (eligiendo) {
      cambiar.mutate({ id: eligiendo.id, esPublica: !publicas }, { onSuccess: () => setEligiendo(null) });
    }
  }

  return (
    <>
      <Tabs value={publicas ? 'publicas' : 'pendientes'} onChange={(_evento, valor) => cambiarSolapa(valor === 'publicas')} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab value="pendientes" label="Por aprobar" sx={{ textTransform: 'none' }} />
        <Tab value="publicas" label="Publicadas" sx={{ textTransform: 'none' }} />
      </Tabs>

      {soluciones.isPending && <Cargando />}
      {soluciones.isError && <ErrorCarga error={soluciones.error} reintentar={() => soluciones.refetch()} />}
      {soluciones.data && soluciones.data.soluciones.length === 0 && (
        <Vacio texto={publicas ? 'Todavía no publicaste soluciones.' : 'No hay soluciones verificadas esperando aprobación.'} />
      )}
      {soluciones.data && (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {soluciones.data.soluciones.map((solucion) => {
            const tipo = tiposSolucion.find((item) => item.valor === solucion.tipo)?.texto ?? solucion.tipo;
            const autor = solucion.empleado_id ? nombres.data?.porEmpleado[solucion.empleado_id] : undefined;
            return (
              <Paper key={solucion.id} variant="outlined" sx={{ p: 2, display: 'grid', gap: 1 }}>
                <Typography sx={{ whiteSpace: 'pre-wrap' }}>{solucion.descripcion}</Typography>
                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  <EnlaceMui component={Link} to={`/consultas/${solucion.consulta_id}`} underline="hover" color="primary.dark">
                    Consulta {solucion.consulta_id}
                  </EnlaceMui>
                  {' · '}
                  {tipo}
                  {autor ? ` · ${autor}` : ''}
                  {` · actualizada el ${formatearDia(solucion.fecha_actualizacion)}`}
                </Typography>
                <Box>
                  <Button size="small" variant={publicas ? 'outlined' : 'contained'} color={publicas ? 'inherit' : 'primary'} onClick={() => setEligiendo(solucion)}>
                    {publicas ? 'Quitar de las públicas' : 'Publicar'}
                  </Button>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
      <Paginacion datos={soluciones.data?.paginacion} onCambio={setPagina} />

      {eligiendo && (
        <Confirmacion
          titulo={publicas ? 'Quitar de las públicas' : 'Publicar la solución'}
          texto={
            publicas
              ? 'La solución deja de estar publicada. Podés volver a publicarla después.'
              : 'La solución queda publicada. Podés quitarla de las públicas más adelante.'
          }
          textoBoton={publicas ? 'Quitar' : 'Publicar'}
          pendiente={cambiar.isPending}
          error={cambiar.isError ? mensajeDeError(cambiar.error) : null}
          alConfirmar={confirmar}
          alCancelar={() => setEligiendo(null)}
        />
      )}
    </>
  );
}
