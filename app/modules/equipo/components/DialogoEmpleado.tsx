import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { CampoSelect } from '../../../shared/components/CampoSelect';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { ChipsSeleccion } from '../../../shared/components/ChipsSeleccion';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useEspecialidades } from '../../catalogos/hooks/useCatalogos';
import { useCrearEmpleado, useEditarEmpleado } from '../hooks/useGuardarEmpleado';
import { usePermisos } from '../hooks/usePermisos';
import { empleadoSchema, estadosEmpleo, type EmpleadoForm } from '../schemas';
import type { Empleado } from '../types';

interface Props {
  // con un empleado se edita; sin el se da de alta uno nuevo
  empleado?: Empleado;
  alCerrar: () => void;
}

function hoy() {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function DialogoEmpleado({ empleado, alCerrar }: Props) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const permisos = usePermisos();
  const especialidades = useEspecialidades();
  const crear = useCrearEmpleado();
  const editar = useEditarEmpleado();

  const { control, handleSubmit, setError } = useForm<EmpleadoForm>({
    resolver: zodResolver(empleadoSchema),
    defaultValues: {
      usuario: { email: empleado?.email ?? '', nombre_completo: empleado?.nombre_completo ?? '', telefono: empleado?.telefono ?? '' },
      empleado: { estado: empleado?.estado ?? 'activo', fecha_ingreso: empleado?.fecha_ingreso ?? hoy() },
      permisos: empleado?.permisos ?? [],
      especialidades: (empleado?.especialidades ?? []).map((especialidad) => String(especialidad.id)),
    },
  });

  const guardar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    try {
      if (empleado) {
        await editar.mutateAsync({ original: empleado, form: valores });
      } else {
        await crear.mutateAsync(valores);
      }
      alCerrar();
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo guardar el empleado.'));
    }
  });

  const enviando = crear.isPending || editar.isPending;

  return (
    <Dialog open onClose={enviando ? undefined : alCerrar} fullWidth maxWidth="md" aria-labelledby="titulo-empleado">
      <DialogTitle id="titulo-empleado">{empleado ? 'Editar empleado' : 'Nuevo empleado'}</DialogTitle>
      <form onSubmit={guardar} noValidate>
        <DialogContent sx={{ display: 'grid', gap: 2.5, pt: 1 }}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <CampoTexto name="usuario.nombre_completo" control={control} label="Nombre" required autoComplete="name" />
            <CampoTexto name="usuario.telefono" control={control} label="Teléfono" autoComplete="tel" />
            <CampoTexto
              name="usuario.email"
              control={control}
              label="Email"
              type="email"
              required
              disabled={empleado !== undefined}
              ayuda={empleado ? undefined : 'Con este email inicia sesión.'}
            />
            <CampoSelect name="empleado.estado" control={control} label="Estado de empleo" required opciones={estadosEmpleo} />
            <CampoTexto name="empleado.fecha_ingreso" control={control} label="Fecha de ingreso" type="date" required slotProps={{ inputLabel: { shrink: true } }} />
          </Box>
          <Box sx={{ borderTop: '1px solid #DDE2DF', pt: 2 }}>
            <Box sx={{ fontWeight: 700, mb: 0.5 }}>Accesos de trabajo</Box>
            <Box sx={{ color: 'text.secondary', fontSize: 13, mb: 2 }}>
              Cada acceso habilita una tarea concreta. La persona inicia sesión con su cuenta; sus permisos se asignan aquí y deben corresponder a sus responsabilidades.
            </Box>
          <ChipsSeleccion
            name="permisos"
            control={control}
            titulo="Permisos"
            cargando={permisos.isPending}
            opciones={(permisos.data ?? []).map((permiso) => ({ valor: permiso.codigo, texto: permiso.descripcion || permiso.codigo.replaceAll('_', ' ').toLowerCase() }))}
          />
          </Box>
          <ChipsSeleccion
            name="especialidades"
            control={control}
            titulo="Especialidades"
            cargando={especialidades.isPending}
            opciones={(especialidades.data ?? []).map((especialidad) => ({ valor: String(especialidad.id), texto: especialidad.nombre }))}
          />
          {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={alCerrar} disabled={enviando}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={enviando}>{empleado ? 'Guardar' : 'Crear empleado'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
