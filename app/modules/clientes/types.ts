export interface Cliente {
  // el id de cliente es el que usan las consultas como cliente_id, distinto del usuario_id
  id: string;
  usuario_id: string;
  email: string;
  nombre_completo: string;
  telefono: string | null;
  activo: boolean;
  razon_social: string;
  direccion: string | null;
  contacto_adicional: string | null;
  info_comercial: string | null;
}
