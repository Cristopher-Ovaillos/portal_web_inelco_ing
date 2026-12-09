export interface Adjunto {
  id: number;
  mensaje_id: number;
  nombre_archivo: string;
  tipo_archivo: string;
  tamano: number;
  fecha_carga: string;
}

export interface Mensaje {
  id: number;
  chat_id: number;
  // null cuando lo escribio un invitado, que no tiene usuario
  usuario_id: string | null;
  tipo_remitente: 'usuario' | 'ia' | 'sistema';
  contenido: string;
  fecha_envio: string;
  adjuntos: Adjunto[];
}

export interface Sala {
  id: number;
  consulta_id: number;
  fecha_inicio: string;
  fecha_fin: string | null;
}

export interface Participante {
  id: number;
  chat_id: number;
  usuario_id: string;
  rol_chat_id: number;
  rol_chat_nombre: string;
}

// como se muestra el autor de un mensaje: lo decide cada pantalla porque solo ella sabe quien es quien
export interface Autor {
  nombre: string;
  propio: boolean;
}
