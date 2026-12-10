import { Link, Outlet, useLocation, useMatches } from 'react-router';
import { Box, Typography } from '@mui/material';
import BotonSesion from '../components/BotonSesion';
import { useSesion } from '../session/useSesion';
import { menuDe } from './menu';

type Handle = { titulo?: string };

export default function AppLayout() {
  const { autenticado, cargando, sesion, tiene } = useSesion();
  const { pathname } = useLocation();
  const tituloDeRuta = [...useMatches()].reverse()
    .map((coincidencia) => (coincidencia.handle as Handle | undefined)?.titulo)
    .find(Boolean) ?? 'Portal de soporte';
  const titulo = pathname === '/' && (cargando || autenticado) ? 'Portal de soporte' : tituloDeRuta;
  const items = sesion ? menuDe(sesion, tiene) : [];
  // la portada publica arma su propio encabezado: repetir aqui el titulo de la pagina lo diria dos veces
  const esPortada = pathname === '/';

  return (
    <Box className="portal">
      <Box component="header" className="portal-header">
        <Link to="/" className="portal-brand" aria-label="Inelco Ingeniería, ir al inicio">
          <img src="/inelco_logo_footer.svg" alt="Inelco Ingeniería" />
          <span>Portal de soporte</span>
        </Link>
        <Box className="portal-session"><BotonSesion /></Box>
      </Box>
      <Box className={sesion ? 'portal-body portal-body--signed' : 'portal-body'}>
        {sesion && (
          <Box component="nav" aria-label="Menú principal" className="portal-nav">
            <Typography className="portal-nav-label">Espacio de trabajo</Typography>
            {items.map((item) => {
              const activo = item.activoEn ? item.activoEn(pathname) : pathname.startsWith(item.to);
              return <Link key={item.to} to={item.to} className={`portal-nav-link${activo ? ' is-active' : ''}`}
                aria-current={activo ? 'page' : undefined}>{item.texto}</Link>;
            })}
          </Box>
        )}
        <Box component="main" className="portal-main" id="contenido">
          <Box className="portal-main-content">
            {!esPortada && (
              <Box className="portal-page-heading">
                <Typography component="h1">{titulo}</Typography>
              </Box>
            )}
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
