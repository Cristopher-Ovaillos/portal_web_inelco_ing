import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel } from '@mui/material';
import { CampoSelect } from '../../../shared/components/CampoSelect';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useEspecialidades, usePrioridades } from '../hooks/useCatalogos';
import { useGuardarCatalogo } from '../hooks/useGuardarCatalogo';
import { topicoSchema, type TopicoForm } from '../schemas';
import type { Topico } from '../types';

interface Props {
  // con un topico se edita; sin el se crea uno nuevo
  topico?: Topico;
  alCerrar: () => void;
}

export function DialogoTopico({ topico, alCerrar }: Props) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const prioridades = usePrioridades();
  const especialidades = useEspecialidades();
  const guardar = useGuardarCatalogo('topicos', topico?.id);

  const { control, handleSubmit, setError, register } = useForm<TopicoForm>({
    resolver: zodResolver(topicoSchema),
    defaultValues: {
      nombre: topico?.nombre ?? '',
      descripcion: topico?.descripcion ?? '',
      prioridad_id: topico ? String(topico.prioridad_id) : '',
      especialidad_id: topico?.especialidad_id ? String(topico.especialidad_id) : '',
      activo: topico?.activo ?? true,
    },
  });

  const alEnviar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    // sin especialidad el topico es comercial: la API lo reconoce por el null
    let especialidadId: number | null = null;
    if (valores.especialidad_id !== '') {
      especialidadId = Number(valores.especialidad_id);
    }
    try {
      if (topico) {
        await guardar.mutateAsync({
          nombre: valores.nombre,
          descripcion: valores.descripcion === '' ? null : valores.descripcion,
          prioridad_id: Number(valores.prioridad_id),
          especialidad_id: especialidadId,
          activo: valores.activo,
        });
      } else {
        await guardar.mutateAsync({
          nombre: valores.nombre,
          descripcion: valores.descripcion === '' ? undefined : valores.descripcion,
          prioridad_id: Number(valores.prioridad_id),
          especialidad_id: especialidadId,
        });
      }
      alCerrar();
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo guardar el tópico.'));
    }
  });

  return (
    <Dialog open onClose={guardar.isPending ? undefined : alCerrar} fullWidth maxWidth="sm" aria-labelledby="titulo-topico">
      <DialogTitle id="titulo-topico">{topico ? 'Editar tópico' : 'Nuevo tópico'}</DialogTitle>
      <form onSubmit={alEnviar} noValidate>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <CampoTexto name="nombre" control={control} label="Nombre" required />
          <CampoTexto name="descripcion" control={control} label="Descripción" multiline minRows={2} />
          <CampoSelect
            name="prioridad_id"
            control={control}
            label="Prioridad"
            required
            cargando={prioridades.isPending}
            opciones={(prioridades.data ?? []).map((prioridad) => ({ valor: String(prioridad.id), texto: prioridad.nombre }))}
          />
          <CampoSelect
            name="especialidad_id"
            control={control}
            label="Especialidad"
            cargando={especialidades.isPending}
            opciones={[
              { valor: '', texto: 'Ninguna (tópico comercial)' },
              ...(especialidades.data ?? []).map((especialidad) => ({ valor: String(especialidad.id), texto: especialidad.nombre })),
            ]}
            ayuda="Un tópico sin especialidad es comercial: lo atiende el equipo comercial."
          />
          {topico && <FormControlLabel control={<Checkbox defaultChecked={topico.activo} {...register('activo')} />} label="Activo (se ofrece al crear consultas)" />}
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
