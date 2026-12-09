export interface TopicoComercial {
  id: number;
  nombre: string;
  descripcion: string | null;
}

// lo que responde la API al crear la consulta: codigo_chat es la llave de la conversacion del invitado
// y solo se entrega en esta respuesta, por eso hay que mostrarlo ahora
export interface ConsultaComercialCreada {
  id: number;
  codigo_chat: string | null;
}
