import { Navigate, Outlet } from 'react-router';
import { Alert } from '@mui/material';
import { Cargando, mensajeDeError } from '../components/Estados';
import { useSesion } from '../session/useSesion';

// todo lo que cuelga de este marco pide sesion: sin ella se vuelve al inicio, que es publico
export default function RequiereSesion() {
  const { autenticado, cargando, error, sesion } = useSesion();

  if (cargando) {
    return <Cargando />;
  }
  if (!autenticado) {
    return <Navigate to="/" replace />;
  }
  // la cuenta existe en auth0 pero no esta habilitada en Inelco: no hay nada que mostrar
  if (error || !sesion) {
    return <Alert severity="error">{mensajeDeError(error)} Probá cerrar la sesión y entrar de nuevo.</Alert>;
  }
  return <Outlet />;
}
