import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { z } from 'zod';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { Cargando, ErrorCarga } from '../../../shared/components/Estados';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useSesion } from '../../../shared/session/useSesion';
import { useGuardarPerfil, usePerfil, type Usuario } from '../hooks/usePerfil';

export const handle = { titulo: 'Mi perfil' };

export function meta() {
  return [{ title: 'Mi perfil · Inelco Soporte' }];
}

// los nombres de los campos son los de la API: un error 400 por campo cae en el campo correcto
const perfilSchema = z.object({
  nombre_completo: z.string().trim().min(1, 'El nombre es obligatorio').max(150, 'Máximo 150 caracteres'),
  telefono: z.string().max(50, 'Máximo 50 caracteres'),
});

type PerfilForm = z.infer<typeof perfilSchema>;

function FormularioPerfil({ usuario }: { usuario: Usuario }) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const guardar = useGuardarPerfil(usuario.id);

  const { control, handleSubmit, setError } = useForm<PerfilForm>({
    resolver: zodResolver(perfilSchema),
    defaultValues: { nombre_completo: usuario.nombre_completo, telefono: usuario.telefono ?? '' },
  });

  const alEnviar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    let telefono: string | null = valores.telefono;
    if (telefono === '') {
      telefono = null;
    }
    try {
      await guardar.mutateAsync({ nombre_completo: valores.nombre_completo, telefono: telefono });
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo guardar el perfil.'));
    }
  });

  return (
    <Paper component="form" variant="outlined" onSubmit={alEnviar} noValidate sx={{ p: 3, display: 'grid', gap: 2.5, maxWidth: 560 }}>
      <CampoTexto name="nombre_completo" control={control} label="Nombre" required autoComplete="name" />
      <CampoTexto name="telefono" control={control} label="Teléfono" autoComplete="tel" />
      <TextField label="Email" value={usuario.email} disabled helperText="El email es con el que iniciás sesión y no se cambia desde acá." />
      {guardar.isSuccess && <Alert severity="success">Guardado.</Alert>}
      {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
      <Box>
        <Button type="submit" variant="contained" disabled={guardar.isPending}>Guardar</Button>
      </Box>
      <Typography color="text.secondary" sx={{ fontSize: 14 }}>
        La contraseña se cambia desde la pantalla de inicio de sesión, con la opción de recuperarla.
      </Typography>
    </Paper>
  );
}

export default function PerfilPage() {
  const { sesion } = useSesion();
  const perfil = usePerfil(sesion?.usuario_id);

  if (perfil.isPending) {
    return <Cargando />;
  }
  if (perfil.isError) {
    return <ErrorCarga error={perfil.error} reintentar={() => perfil.refetch()} />;
  }
  return <FormularioPerfil usuario={perfil.data} />;
}
