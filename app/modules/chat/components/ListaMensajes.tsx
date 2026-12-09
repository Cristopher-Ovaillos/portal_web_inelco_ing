import { useLayoutEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { formatearFecha } from '../../../shared/formato';
import type { Autor, Mensaje } from '../types';

// mensajes del mas viejo al mas nuevo. la API los entrega al reves, quien llama los da vuelta
export function ListaMensajes({ mensajes, autorDe }: { mensajes: Mensaje[]; autorDe: (mensaje: Mensaje) => Autor }) {
  const lista = useRef<HTMLDivElement>(null);
  const seguirFinal = useRef(true);

  useLayoutEffect(() => {
    if (seguirFinal.current && lista.current) {
      lista.current.scrollTop = lista.current.scrollHeight;
    }
  }, [mensajes.at(-1)?.id]);

  function alDesplazarse() {
    if (lista.current) {
      const distanciaAlFinal = lista.current.scrollHeight - lista.current.scrollTop - lista.current.clientHeight;
      seguirFinal.current = distanciaAlFinal < 48;
    }
  }

  return (
    <Box ref={lista} onScroll={alDesplazarse} role="log" aria-live="polite" sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {mensajes.length === 0 && <Typography color="text.secondary">Todavía no hay mensajes.</Typography>}
      {mensajes.map((mensaje) => (
        <MensajeEnLista key={mensaje.id} mensaje={mensaje} autor={autorDe(mensaje)} />
      ))}
    </Box>
  );
}

function MensajeEnLista({ mensaje, autor }: { mensaje: Mensaje; autor: Autor }) {
  // los avisos del sistema (alguien se asigno, se cerro la consulta) van como una linea suelta
  if (mensaje.tipo_remitente === 'sistema') {
    return <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>{mensaje.contenido}</Typography>;
  }

  let alineacion = 'flex-start';
  let fondo = '#FFFFFF';
  if (autor.propio) {
    alineacion = 'flex-end';
    fondo = 'background.default';
  }

  return (
    <Box sx={{ alignSelf: alineacion, maxWidth: '80%', px: 1.5, py: 1, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: fondo }}>
      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
        {autor.nombre}
        <Typography component="span" sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 400, ml: 1, fontVariantNumeric: 'tabular-nums' }}>
          {formatearFecha(mensaje.fecha_envio)}
        </Typography>
      </Typography>
      <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{mensaje.contenido}</Typography>
    </Box>
  );
}
