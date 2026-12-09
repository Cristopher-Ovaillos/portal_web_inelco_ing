import { Box } from '@mui/material';

// una fila "nombre ... valor" de las fichas de informacion
export function Dato({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, py: 1, fontSize: 14, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Box component="span" sx={{ color: 'text.secondary' }}>{nombre}</Box>
      <Box component="span" sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{children}</Box>
    </Box>
  );
}
