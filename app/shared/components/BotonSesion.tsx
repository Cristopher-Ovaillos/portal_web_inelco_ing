import { useAuth0 } from '@auth0/auth0-react';
import { Box, Button, Typography } from '@mui/material';

export default function BotonSesion() {
  const { isLoading, isAuthenticated, user, error, loginWithRedirect, logout } = useAuth0();

  if (isLoading) {
    return <Typography sx={{ fontSize: 14 }}>Cargando sesión…</Typography>;
  }

  if (error) {
    return <Typography sx={{ fontSize: 14 }}>No se pudo iniciar sesión: {error.message}</Typography>;
  }

  if (!isAuthenticated) {
    return <Button variant="contained" size="small" onClick={() => loginWithRedirect()}>Iniciar sesión</Button>;
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 14, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={user?.email}>
        {user?.email}
      </Typography>
      <Button variant="outlined" size="small" color="inherit" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
        Cerrar sesión
      </Button>
    </Box>
  );
}
