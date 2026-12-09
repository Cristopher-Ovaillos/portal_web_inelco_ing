import type { Autor, Mensaje } from '../chat/types';

// quien escribio cada mensaje depende de quien lo mira: lo propio es "Vos", el resto se nombra.
// los nombres del equipo salen de los empleados, y un mensaje de un usuario que no es del equipo es del cliente
export function crearAutorDe(miUsuarioId: string, nombresDelEquipo: Record<string, string>, nombreDelCliente = 'Cliente') {
  return (mensaje: Mensaje): Autor => {
    if (mensaje.tipo_remitente === 'ia') {
      return { nombre: 'Asistente IA', propio: false };
    }
    if (mensaje.usuario_id === miUsuarioId) {
      return { nombre: 'Vos', propio: true };
    }
    if (mensaje.usuario_id === null) {
      return { nombre: 'Invitado', propio: false };
    }
    const delEquipo = nombresDelEquipo[mensaje.usuario_id];
    if (delEquipo) {
      return { nombre: `${delEquipo} · Técnico`, propio: false };
    }
    return { nombre: nombreDelCliente, propio: false };
  };
}
