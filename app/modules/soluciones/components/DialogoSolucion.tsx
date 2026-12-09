import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { CampoSelect } from '../../../shared/components/CampoSelect';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useEditarSolucion, useProponerSolucion } from '../hooks/useSoluciones';
import { solucionSchema, tiposSolucion, type SolucionForm } from '../schemas';
import type { Solucion } from '../types';

interface Props {
  consultaId: number;
  // con una solucion se edita; sin ella se propone una nueva
  solucion?: Solucion;
  alCerrar: () => void;
}

export function DialogoSolucion({ consultaId, solucion, alCerrar }: Props) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const proponer = useProponerSolucion(consultaId);
  const editar = useEditarSolucion(solucion?.id ?? 0);

  const { control, handleSubmit, setError } = useForm<SolucionForm>({
    resolver: zodResolver(solucionSchema),
    defaultValues: { descripcion: solucion?.descripcion ?? '', tipo: solucion?.tipo ?? 'definitiva' },
  });

  const guardar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    try {
      if (solucion) {
        await editar.mutateAsync(valores);
      } else {
        await proponer.mutateAsync(valores);
      }
      alCerrar();
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo guardar la solución.'));
    }
  });

  const enviando = proponer.isPending || editar.isPending;

  return (
    <Dialog open onClose={enviando ? undefined : alCerrar} fullWidth maxWidth="sm" aria-labelledby="titulo-solucion">
      <DialogTitle id="titulo-solucion">{solucion ? 'Editar la solución' : 'Proponer una solución'}</DialogTitle>
      <form onSubmit={guardar} noValidate>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <CampoTexto name="descripcion" control={control} label="Qué hay que hacer" required multiline minRows={4} />
          <CampoSelect name="tipo" control={control} label="Tipo" required opciones={tiposSolucion} />
          {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={alCerrar} disabled={enviando}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={enviando}>Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
