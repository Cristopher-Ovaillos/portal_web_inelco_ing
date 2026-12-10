import { Navigate } from 'react-router';
import { Box, Typography } from '@mui/material';
import { Cargando } from '../../../shared/components/Estados';
import { pantallaInicial } from '../../../shared/layout/menu';
import { useSesion } from '../../../shared/session/useSesion';
import { FormularioComercial } from '../components/FormularioComercial';

export const handle = { titulo: 'Consulta comercial' };

export function meta() {
  return [{ title: 'Consulta comercial · Inelco Soporte' }];
}

export default function InicioPage() {
  const { autenticado, cargando, sesion, tiene } = useSesion();

  if (cargando) {
    return <Cargando />;
  }
  if (autenticado && sesion) {
    return <Navigate to={pantallaInicial(sesion, tiene)} replace />;
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(0, 1.4fr)' }, gap: { xs: 4, lg: 8 }, alignItems: 'start', pt: { xs: 1, lg: 3 } }}>
      <Box component="section" sx={{ minWidth: 0 }}>
        <Typography component="h1" sx={{ fontFamily: 'var(--font-display)', fontSize: { xs: 48, sm: 64 }, fontWeight: 700, lineHeight: 1, mb: 3 }}>Soporte para tus instalaciones</Typography>
        <Typography sx={{ fontSize: 18, lineHeight: 1.5, mb: 2, maxWidth: 460 }}>Consultá al equipo de Inelco Ingeniería. Si ya sos cliente, iniciá sesión para reportar fallas técnicas y seguir tus casos.</Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.6, maxWidth: 460 }}>Si necesitás información comercial, completá el formulario. No hace falta crear una cuenta.</Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <FormularioComercial />
      </Box>
    </Box>
  );
}
