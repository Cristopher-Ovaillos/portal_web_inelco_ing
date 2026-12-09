import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Link as EnlaceMui, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { Cargando, ErrorCarga, Vacio } from '../../../shared/components/Estados';
import { Paginacion } from '../../../shared/components/Paginacion';
import { formatearDia } from '../../../shared/formato';
import { useRetardo } from '../../../shared/hooks/useRetardo';
import { useTopicos } from '../../catalogos/hooks/useCatalogos';
import { tiposSolucion } from '../../soluciones/schemas';
import { useResueltas } from '../hooks/useResueltas';

export const handle = { titulo: 'Consultas resueltas' };

export function meta() {
  return [{ title: 'Consultas resueltas · Inelco Soporte' }];
}

export default function ResueltasPage() {
  const [pagina, setPagina] = useState(0);
  const [texto, setTexto] = useState('');
  const [topico, setTopico] = useState('');
  const [tipo, setTipo] = useState('');
  const busqueda = useRetardo(texto);
  const topicos = useTopicos();

  const resueltas = useResueltas({ page: pagina, q: busqueda, topico_id: topico, tipo_solucion: tipo });
  const buscando = busqueda.trim().length >= 2;

  // cambiar un filtro vuelve a la primera pagina: la tercera de otra busqueda puede no existir
  function filtrar(cambiar: () => void) {
    cambiar();
    setPagina(0);
  }

  return (
    <>
      <Box role="search" sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Buscar por palabras clave, por ejemplo falla de tierra"
          value={texto}
          onChange={(evento) => filtrar(() => setTexto(evento.target.value))}
          sx={{ flex: 1, minWidth: 260, bgcolor: 'background.paper' }}
          slotProps={{ htmlInput: { 'aria-label': 'Buscar consultas resueltas' } }}
        />
        <TextField
          select
          size="small"
          value={topico}
          onChange={(evento) => filtrar(() => setTopico(evento.target.value))}
          sx={{ minWidth: 200, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Tópico' } }}
        >
          <MenuItem value="">Todos los tópicos</MenuItem>
          {(topicos.data ?? []).map((item) => (
            <MenuItem key={item.id} value={String(item.id)}>{item.nombre}</MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          value={tipo}
          onChange={(evento) => filtrar(() => setTipo(evento.target.value))}
          sx={{ minWidth: 180, bgcolor: 'background.paper' }}
          slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Tipo de solución' } }}
        >
          <MenuItem value="">Todos los tipos</MenuItem>
          {tiposSolucion.map((item) => (
            <MenuItem key={item.valor} value={item.valor}>{item.texto}</MenuItem>
          ))}
        </TextField>
      </Box>

      {!buscando && <Vacio texto="Escribí al menos 2 letras para buscar entre las consultas ya resueltas." />}
      {buscando && resueltas.isPending && <Cargando />}
      {buscando && resueltas.isError && <ErrorCarga error={resueltas.error} reintentar={() => resueltas.refetch()} />}
      {buscando && resueltas.data && resueltas.data.resultados.length === 0 && <Vacio texto="No hay consultas resueltas con esa búsqueda." />}
      {buscando && resueltas.data && (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {resueltas.data.resultados.map((item) => (
            <Paper key={item.consulta_id} variant="outlined" sx={{ p: 2, display: 'grid', gap: 0.75 }}>
              <Typography sx={{ fontWeight: 600 }}>
                <EnlaceMui component={Link} to={`/consultas/${item.consulta_id}`} underline="hover" color="primary.dark">
                  Consulta {item.consulta_id}
                </EnlaceMui>
                {' · '}
                {item.topico_nombre}
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 14 }}>{item.descripcion}</Typography>
              <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>
                <b>Solución:</b> {item.solucion.descripcion}
              </Typography>
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                {tiposSolucion.find((opcion) => opcion.valor === item.solucion.tipo)?.texto ?? item.solucion.tipo} · cerrada el {formatearDia(item.fecha_cierre)}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}
      {buscando && <Paginacion datos={resueltas.data?.paginacion} onCambio={setPagina} />}
    </>
  );
}
