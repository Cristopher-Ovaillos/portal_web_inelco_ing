import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Checkbox, FormControlLabel, Paper, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { CampoSelect } from '../../../shared/components/CampoSelect';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useTopicos } from '../../catalogos/hooks/useCatalogos';
import { useCrearConsulta } from '../hooks/useCrearConsulta';
import { consultaSchema, type ConsultaForm } from '../schemas';
import { obtenerUbicacion } from '../ubicacion';

export const handle = { titulo: 'Nueva consulta' };

export function meta() {
  return [{ title: 'Nueva consulta · Inelco Soporte' }];
}

export default function CrearConsultaPage() {
  const navigate = useNavigate();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [conUbicacion, setConUbicacion] = useState(false);

  const { control, handleSubmit, setError, setValue, watch } = useForm<ConsultaForm>({
    resolver: zodResolver(consultaSchema),
    defaultValues: { tipo: 'tecnica', sistema_externo_id: '', topico_id: '', descripcion: '' },
  });
  const tipo = watch('tipo');
  const topicos = useTopicos(tipo);
  const crear = useCrearConsulta(tipo);

  // los topicos de una tecnica y de una comercial son distintos: al cambiar de tipo se borra el elegido
  function cambiarTipo(nuevo: 'tecnica' | 'comercial' | null) {
    if (nuevo === null) {
      return;
    }
    setValue('tipo', nuevo);
    setValue('topico_id', '');
  }

  const alEnviar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    const topicoId = Number(valores.topico_id);
    try {
      let cuerpo: object = { topico_id: topicoId, descripcion: valores.descripcion };
      if (valores.tipo === 'tecnica') {
        // la API pide la prioridad al crear una tecnica: es la que ya trae el topico elegido
        const topico = topicos.data?.find((item) => item.id === topicoId);
        let ubicacion = undefined;
        if (conUbicacion) {
          ubicacion = await obtenerUbicacion();
        }
        cuerpo = {
          topico_id: topicoId,
          prioridad_id: topico?.prioridad_id,
          descripcion: valores.descripcion,
          sistema_externo_id: valores.sistema_externo_id,
          ubicacion: ubicacion,
        };
      }
      const respuesta = await crear.mutateAsync(cuerpo);
      navigate(`/consultas/${respuesta.data.id}`);
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo crear la consulta.'));
    }
  });

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(240px, 1fr)' }, gap: 3, alignItems: 'start' }}>
    <Paper component="form" variant="outlined" onSubmit={alEnviar} noValidate sx={{ minWidth: 0, p: { xs: 2, sm: 3 }, display: 'grid', gap: 2.5 }}>
      <Box>
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700, mb: 0.5 }}>Contanos qué pasó</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 14 }}>Elegí el tipo de consulta y describí el problema con los datos que tengas.</Typography>
      </Box>
      <ToggleButtonGroup exclusive size="small" value={tipo} onChange={(_evento, valor) => cambiarTipo(valor)} aria-label="Tipo de consulta">
        <ToggleButton value="tecnica" sx={{ textTransform: 'none', px: 2 }}>Técnica</ToggleButton>
        <ToggleButton value="comercial" sx={{ textTransform: 'none', px: 2 }}>Comercial</ToggleButton>
      </ToggleButtonGroup>

      {tipo === 'tecnica' && <CampoTexto name="sistema_externo_id" control={control} label="Sistema afectado" required />}
      <CampoSelect
        name="topico_id"
        control={control}
        label="Tópico"
        required
        cargando={topicos.isPending}
        opciones={(topicos.data ?? []).map((topico) => ({ valor: String(topico.id), texto: topico.nombre }))}
      />
      <CampoTexto name="descripcion" control={control} label="Descripción" required multiline minRows={4} />
      {tipo === 'tecnica' && (
        <FormControlLabel
          control={<Checkbox checked={conUbicacion} onChange={(evento) => setConUbicacion(evento.target.checked)} />}
          label="Incluir mi ubicación para registrar el clima del lugar"
        />
      )}

      {topicos.isError && <Alert severity="error">No se pudieron cargar los tópicos.</Alert>}
      {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <Button type="submit" variant="contained" disabled={crear.isPending}>Enviar consulta</Button>
        <Button component={Link} to="/consultas" variant="outlined" color="inherit">Cancelar</Button>
      </Box>
    </Paper>
    <Box component="aside" sx={{ p: 3, bgcolor: '#E9ECEB', borderLeft: '3px solid #B52B27' }}>
      <Typography component="h2" sx={{ fontWeight: 700, fontSize: 16, mb: 1 }}>Después de enviarla</Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.55 }}>Vas a ver el número de consulta y podrás seguirla desde Mis consultas. Desde el detalle podés continuar la conversación y pedir atención de una persona.</Typography>
    </Box>
    </Box>
  );
}
