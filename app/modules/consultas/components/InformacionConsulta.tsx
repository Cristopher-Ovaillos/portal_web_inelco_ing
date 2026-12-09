import { Paper, Typography } from '@mui/material';
import { Dato } from '../../../shared/components/Dato';
import { EtiquetaPrioridad } from '../../../shared/components/Etiqueta';
import { formatearFecha } from '../../../shared/formato';
import type { ConsultaDetalle } from '../types';

// lo que se guardo del lugar al abrir la consulta (datos_sistema_cache): el clima del momento del reclamo
interface FotoDelSistema {
  clima?: { temperatura_c: number; humedad_pct: number; viento_kmh: number } | null;
}

export function InformacionConsulta({ consulta, tecnico }: { consulta: ConsultaDetalle; tecnico?: string }) {
  const foto = consulta.datos_sistema_cache as FotoDelSistema | null;
  const clima = foto?.clima;

  return (
    <Paper variant="outlined" component="section" aria-labelledby="titulo-informacion" sx={{ p: 2 }}>
      <Typography id="titulo-informacion" component="h2" sx={{ fontSize: 16, fontWeight: 600, mb: 0.5 }}>Información</Typography>
      {consulta.sistema_externo_id && <Dato nombre="Sistema">{consulta.sistema_externo_id}</Dato>}
      <Dato nombre="Tópico">{consulta.topico_nombre}</Dato>
      <Dato nombre="Prioridad"><EtiquetaPrioridad nombre={consulta.prioridad_nombre} /></Dato>
      <Dato nombre="Creada">{formatearFecha(consulta.fecha_creacion)}</Dato>
      <Dato nombre="Técnico">{tecnico ?? 'Sin asignar'}</Dato>
      {clima && (
        <Dato nombre="Clima al reportar">
          {clima.temperatura_c} °C · humedad {clima.humedad_pct} % · viento {clima.viento_kmh} km/h
        </Dato>
      )}
      {consulta.veces_reabierta > 0 && <Dato nombre="Reaperturas">{consulta.veces_reabierta}</Dato>}
      {consulta.fecha_cierre && <Dato nombre="Cerrada">{formatearFecha(consulta.fecha_cierre)}</Dato>}
      {consulta.calificacion_atencion !== null && (
        <Dato nombre="Calificación">{consulta.calificacion_atencion} de 5{consulta.comentario_calificacion ? ` · ${consulta.comentario_calificacion}` : ''}</Dato>
      )}
    </Paper>
  );
}
