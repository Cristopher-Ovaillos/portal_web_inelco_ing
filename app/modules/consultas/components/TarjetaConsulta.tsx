import { Link } from 'react-router';
import { Box, Link as EnlaceMui, Paper, Typography } from '@mui/material';
import { EtiquetaEstado, EtiquetaPrioridad } from '../../../shared/components/Etiqueta';
import { formatearFecha } from '../../../shared/formato';
import type { Consulta } from '../types';

export function TarjetaConsulta({ consulta, tecnico }: { consulta: Consulta; tecnico?: string }) {
  return (
    <Paper component="article" variant="outlined" sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 1 }}>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
        Consulta #{consulta.id} · {formatearFecha(consulta.fecha_creacion)}
      </Typography>
      <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>
        <EnlaceMui component={Link} to={`/consultas/${consulta.id}`} underline="hover" color="primary.dark">
          {consulta.topico_nombre}
        </EnlaceMui>
      </Typography>
      <Typography sx={{ fontSize: 15, lineHeight: 1.5, overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', mb: 0.5 }}>{consulta.descripcion}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap', borderTop: '1px solid #E2E6E4', pt: 1.75, mt: 0.5 }}>
        <EtiquetaEstado estado={consulta.estado} />
        <EtiquetaPrioridad nombre={consulta.prioridad_nombre} />
        <Typography sx={{ fontSize: 14, color: 'text.secondary', ml: { sm: 'auto' } }}>
          {tecnico ? `Atiende ${tecnico}` : 'Aún sin técnico asignado'}
        </Typography>
      </Box>
    </Paper>
  );
}
