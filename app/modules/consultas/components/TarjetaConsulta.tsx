import { Link } from 'react-router';
import { Box, Link as EnlaceMui, Paper, Typography } from '@mui/material';
import { EtiquetaEstado, EtiquetaPrioridad } from '../../../shared/components/Etiqueta';
import { formatearFecha } from '../../../shared/formato';
import type { Consulta } from '../types';

export function TarjetaConsulta({ consulta, tecnico }: { consulta: Consulta; tecnico?: string }) {
  return (
    <Paper component="article" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, flexWrap: 'wrap' }}>
        <Typography component="h2" sx={{ fontSize: 17, fontWeight: 700 }}>
          <EnlaceMui component={Link} to={`/consultas/${consulta.id}`} underline="hover" color="primary.dark">
            {consulta.topico_nombre} <span style={{ fontSize: 13, fontWeight: 400, color: '#5B656D' }}>#{consulta.id}</span>
          </EnlaceMui>
        </Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{formatearFecha(consulta.fecha_creacion)}</Typography>
      </Box>
      <Typography sx={{ fontSize: 14, lineHeight: 1.5, overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{consulta.descripcion}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', borderTop: '1px solid #E2E6E4', pt: 1.5 }}>
        <EtiquetaEstado estado={consulta.estado} />
        <EtiquetaPrioridad nombre={consulta.prioridad_nombre} />
        <Typography sx={{ fontSize: 12, color: 'text.secondary', ml: { sm: 'auto' } }}>
          {tecnico ? `Atiende ${tecnico}` : 'Aún sin técnico asignado'}
        </Typography>
      </Box>
    </Paper>
  );
}
