import { useState } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { CampoSelect } from '../../../shared/components/CampoSelect';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { limpiarVacios } from '../../../shared/forms/limpiarVacios';
import { consultaComercialSchema, type ConsultaComercialForm } from '../schemas';
import { useEnviarConsultaComercial, useTopicosComerciales } from '../hooks/useConsultaComercial';
import type { ConsultaComercialCreada } from '../types';

export function FormularioComercial() {
  const [creada, setCreada] = useState<ConsultaComercialCreada | null>(null);
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const topicos = useTopicosComerciales();
  const enviar = useEnviarConsultaComercial();

  const { control, handleSubmit, setError } = useForm<ConsultaComercialForm>({
    resolver: zodResolver(consultaComercialSchema),
    defaultValues: { guest_nombre: '', guest_email: '', guest_telefono: '', topico_id: '', descripcion: '' },
  });

  const alEnviar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    try {
      const cuerpo = limpiarVacios({ ...valores, topico_id: Number(valores.topico_id) });
      const respuesta = await enviar.mutateAsync(cuerpo);
      setCreada(respuesta.data);
    } catch (error) {
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo enviar la consulta.'));
    }
  });

  // el invitado no tiene cuenta: el codigo del chat es lo unico que le permite volver a la conversacion
  if (creada) {
    if (!creada.codigo_chat) {
      return (
        <Paper variant="outlined" sx={{ p: 3, display: 'grid', gap: 2 }}>
          <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700 }}>No pudimos abrir la conversación</Typography>
          <Typography>La consulta #{creada.id} se recibió, pero todavía no tiene un enlace para continuarla. Conservá este número para comunicarte con Inelco.</Typography>
        </Paper>
      );
    }

    const enlace = `${window.location.origin}/conversacion/${creada.codigo_chat}`;
    async function copiarEnlace() {
      try {
        await navigator.clipboard.writeText(enlace);
        setEnlaceCopiado(true);
      } catch {
        setErrorCopia(true);
      }
    }

    return (
      <Paper variant="outlined" sx={{ p: 3, display: 'grid', gap: 2 }}>
        <Box>
          <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700 }}>Seguí tu consulta</Typography>
          <Typography color="text.secondary" sx={{ fontSize: 14 }}>Consulta #{creada.id}</Typography>
        </Box>
        <Typography>Guardá este enlace para volver a la conversación con el equipo comercial.</Typography>
        <TextField size="small" fullWidth value={enlace} slotProps={{ input: { readOnly: true }, htmlInput: { 'aria-label': 'Enlace de la conversación' } }} />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant="contained" component={Link} to={`/conversacion/${creada.codigo_chat}`}>Abrir conversación</Button>
          <Button variant="outlined" onClick={copiarEnlace}>{enlaceCopiado ? 'Enlace copiado' : 'Copiar enlace'}</Button>
        </Box>
        {errorCopia && <Typography color="text.secondary" sx={{ fontSize: 14 }}>Seleccioná el enlace de arriba para copiarlo manualmente.</Typography>}
      </Paper>
    );
  }

  return (
    <Paper component="form" variant="outlined" onSubmit={alEnviar} noValidate sx={{ p: 3, display: 'grid', gap: 2.5 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
        <CampoTexto name="guest_nombre" control={control} label="Nombre" required autoComplete="name" />
        <CampoTexto name="guest_email" control={control} label="Email" type="email" required autoComplete="email" />
        <CampoTexto name="guest_telefono" control={control} label="Teléfono" autoComplete="tel" />
      </Box>
      <CampoSelect
        name="topico_id"
        control={control}
        label="Tópico comercial"
        required
        cargando={topicos.isPending}
        opciones={(topicos.data ?? []).map((topico) => ({ valor: String(topico.id), texto: topico.nombre }))}
      />
      <CampoTexto name="descripcion" control={control} label="Descripción" required multiline minRows={4} />
      {topicos.isError && <Alert severity="error">No se pudieron cargar los tópicos. Recargá la página.</Alert>}
      {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
      <Box>
        <Button type="submit" variant="contained" disabled={enviar.isPending}>Enviar consulta</Button>
      </Box>
    </Paper>
  );
}
