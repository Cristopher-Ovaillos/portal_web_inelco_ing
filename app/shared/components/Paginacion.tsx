import { Box, Button, Typography } from '@mui/material';
import type { Paginacion as DatosPagina } from '../api/types';

// la API cuenta las paginas desde 0: la pantalla muestra desde 1
export function Paginacion({ datos, onCambio }: { datos?: DatosPagina; onCambio: (pagina: number) => void }) {
  if (!datos || datos.total === 0) {
    return null;
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
      <Button size="small" variant="outlined" color="inherit" disabled={datos.page === 0} onClick={() => onCambio(datos.page - 1)}>
        Anterior
      </Button>
      <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        Página {datos.page + 1} de {datos.totalPages} · {datos.total} en total
      </Typography>
      <Button
        size="small"
        variant="outlined"
        color="inherit"
        disabled={datos.page + 1 >= datos.totalPages}
        onClick={() => onCambio(datos.page + 1)}
      >
        Siguiente
      </Button>
    </Box>
  );
}
