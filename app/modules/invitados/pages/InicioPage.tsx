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
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) minmax(0, 1.4fr)' }, gap: { xs: 3, lg: 5 }, alignItems: 'start' }}>
      <Box component="section" sx={{ minWidth: 0, pt: { lg: 2 } }}>
        <Typography sx={{ color: 'primary.dark', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', mb: 1.5 }}>INELCO INGENIERÍA</Typography>
        <Typography component="h2" sx={{ fontSize: { xs: 24, sm: 30 }, fontWeight: 700, lineHeight: 1.2, mb: 2 }}>Soporte para tus instalaciones</Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.6, mb: 2 }}>Desde este portal podés consultar al equipo de Inelco Ingeniería. Si ya sos cliente, iniciá sesión para reportar fallas técnicas y seguir tus casos.</Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>Si necesitás información comercial, completá el formulario. No hace falta crear una cuenta.</Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <FormularioComercial />
      </Box>
    </Box>
  );
}
