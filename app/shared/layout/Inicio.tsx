import { Typography } from '@mui/material';

export const handle = { titulo: 'Portal de Soporte' }; //el h1

export function meta() {
  return [{ title: 'Inicio · Inelco Soporte' }];
}//titulo de la pestaña

export default function Inicio() {
  return (
    <>
      <Typography variant="h5" component="h2" gutterBottom>Bienvenido</Typography>
      <Typography color="text.secondary">Elegí una opción del menú.</Typography>
    </>
  );
}
