// las fechas llegan como texto ISO (2026-11-10T09:14:00.000Z) y se muestran en hora local
export function formatearFecha(iso: string | null | undefined) {
  if (!iso) {
    return '—';
  }
  return new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatearDia(iso: string | null | undefined) {
  if (!iso) {
    return '—';
  }
  return new Date(iso).toLocaleDateString('es-AR');
}

// cuanto lleva esperando una consulta: 25 min, 3 h 10 min, 2 d
export function tiempoDesde(iso: string) {
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutos < 60) {
    return `${minutos} min`;
  }
  const horas = Math.floor(minutos / 60);
  if (horas < 24) {
    return `${horas} h ${minutos % 60} min`;
  }
  return `${Math.floor(horas / 24)} d`;
}

// minutos como se leen: 45 min, 2 h 10 min, 3 d 4 h
export function formatearMinutos(minutos: number) {
  const total = Math.round(minutos);
  if (total < 60) {
    return `${total} min`;
  }
  const horas = Math.floor(total / 60);
  if (horas < 24) {
    return `${horas} h ${total % 60} min`;
  }
  return `${Math.floor(horas / 24)} d ${horas % 24} h`;
}
