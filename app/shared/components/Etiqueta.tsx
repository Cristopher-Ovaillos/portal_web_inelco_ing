import { Box, Typography } from '@mui/material';

type Color = 'error' | 'warning' | 'info' | 'success' | 'text.secondary';

// estado y prioridad se dicen con la palabra; el color solo acompaña
function Etiqueta({ texto, color, conPunto = false }: { texto: string; color: Color; conPunto?: boolean }) {
  return (
    <Typography component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.875, fontSize: 15, fontWeight: 600, color: color === 'text.secondary' ? color : `${color}.main` }}>
      {conPunto && <Box component="span" aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'currentColor', flex: 'none' }} />}
      {texto}
    </Typography>
  );
}

// el nombre sale del catalogo de prioridades, que se puede editar: un nombre que no conocemos queda gris
const coloresPrioridad: Record<string, Color> = {
  urgente: 'error',
  critica: 'error',
  alta: 'warning',
  media: 'info',
  baja: 'text.secondary',
};

export function EtiquetaPrioridad({ nombre }: { nombre: string }) {
  const clave = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const color = coloresPrioridad[clave] ?? 'text.secondary';
  return <Etiqueta texto={nombre} color={color} />;
}

const estados: Record<string, { texto: string; color: Color }> = {
  abierta: { texto: 'Abierta', color: 'info' },
  en_progreso: { texto: 'En progreso', color: 'warning' },
  cerrada: { texto: 'Cerrada', color: 'success' },
};

export function EtiquetaEstado({ estado }: { estado: string }) {
  const datos = estados[estado] ?? { texto: estado, color: 'text.secondary' as Color };
  return <Etiqueta texto={datos.texto} color={datos.color} conPunto />;
}

const estadosSolucion: Record<string, { texto: string; color: Color }> = {
  propuesta: { texto: 'Propuesta', color: 'info' },
  aplicada: { texto: 'Aplicada', color: 'warning' },
  verificada: { texto: 'Verificada', color: 'success' },
  fallida: { texto: 'Fallida', color: 'error' },
};

export function EtiquetaEstadoSolucion({ estado }: { estado: string }) {
  const datos = estadosSolucion[estado] ?? { texto: estado, color: 'text.secondary' as Color };
  return <Etiqueta texto={datos.texto} color={datos.color} />;
}
