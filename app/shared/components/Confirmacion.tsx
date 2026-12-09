import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

interface Props {
  titulo: string;
  texto: string;
  textoBoton: string;
  pendiente?: boolean;
  error?: string | null;
  alConfirmar: () => void;
  alCancelar: () => void;
}

// para las acciones que no se deshacen con un clic: se explica que pasa y se pide confirmar
export function Confirmacion({ titulo, texto, textoBoton, pendiente, error, alConfirmar, alCancelar }: Props) {
  return (
    <Dialog open onClose={pendiente ? undefined : alCancelar} fullWidth maxWidth="xs" aria-labelledby="titulo-confirmacion">
      <DialogTitle id="titulo-confirmacion">{titulo}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        <DialogContentText>{texto}</DialogContentText>
        {error && <Alert severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={alCancelar} disabled={pendiente}>Cancelar</Button>
        <Button variant="contained" onClick={alConfirmar} disabled={pendiente}>{textoBoton}</Button>
      </DialogActions>
    </Dialog>
  );
}
