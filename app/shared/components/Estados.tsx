import { Alert, Button, Typography } from '@mui/material';
import { ApiError } from '../api/httpClient';

// los tres casos que toda pantalla con datos tiene que mostrar: cargando, error y vacio
export function Cargando() {
  return (
    <Typography role="status" color="text.secondary" sx={{ py: 3 }}>
      Cargando…
    </Typography>
  );
}

export function ErrorCarga({ error, reintentar }: { error: unknown; reintentar?: () => void }) {
  let mensaje = 'No se pudieron cargar los datos.';
  if (error instanceof ApiError) {
    mensaje = error.message;
  }
  return (
    <Alert
      severity="error"
      action={reintentar ? <Button color="inherit" size="small" onClick={reintentar}>Reintentar</Button> : undefined}
    >
      {mensaje}
    </Alert>
  );
}

// texto de un error de una accion (guardar, enviar...) para mostrarlo junto al boton
export function mensajeDeError(error: unknown) {
  if (error instanceof ApiError) {
    return error.message;
  }
  return 'Ocurrió un error inesperado.';
}

export function Vacio({ texto, children }: { texto: string; children?: React.ReactNode }) {
  return (
    <>
      <Typography color="text.secondary" sx={{ py: 3 }}>{texto}</Typography>
      {children}
    </>
  );
}
