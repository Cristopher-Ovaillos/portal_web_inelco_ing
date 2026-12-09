import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useGuardarCatalogo } from '../hooks/useGuardarCatalogo';
import { especialidadSchema, type EspecialidadForm } from '../schemas';

interface Props {
  catalogo: 'prioridades' | 'especialidades';
  // con un elemento se edita; sin el se crea uno nuevo
  elemento?: { id: number; nombre: string; descripcion?: string | null };
  alCerrar: () => void;
}

// las prioridades tienen solo nombre y las especialidades nombre y descripcion: el mismo dialogo sirve para las dos
export function DialogoNombre({ catalogo, elemento, alCerrar }: Props) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const guardar = useGuardarCatalogo(catalogo, elemento?.id);
  const conDescripcion = catalogo === 'especialidades';
  const titulo = catalogo === 'prioridades' ? 'prioridad' : 'especialidad';

  const { control, handleSubmit, setError } = useForm<EspecialidadForm>({
    resolver: zodResolver(especialidadSchema),
    defaultValues: { nombre: elemento?.nombre ?? '', descripcion: elemento?.descripcion ?? '' },
  });

  const alEnviar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    let cuerpo: object = { nombre: valores.nombre };
    if (conDescripcion && elemento) {
      cuerpo = { nombre: valores.nombre, descripcion: valores.descripcion === '' ? null : valores.descripcion };
    } else if (conDescripcion) {
      cuerpo = { nombre: valores.nombre, descripcion: valores.descripcion === '' ? undefined : valores.descripcion };
    }
    try {
      await guardar.mutateAsync(cuerpo);
      alCerrar();
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, `No se pudo guardar la ${titulo}.`));
    }
  });

  return (
    <Dialog open onClose={guardar.isPending ? undefined : alCerrar} fullWidth maxWidth="xs" aria-labelledby="titulo-nombre">
      <DialogTitle id="titulo-nombre">{elemento ? `Editar ${titulo}` : `Nueva ${titulo}`}</DialogTitle>
      <form onSubmit={alEnviar} noValidate>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <CampoTexto name="nombre" control={control} label="Nombre" required />
          {conDescripcion && <CampoTexto name="descripcion" control={control} label="Descripción" multiline minRows={2} />}
          {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={alCerrar} disabled={guardar.isPending}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={guardar.isPending}>Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
