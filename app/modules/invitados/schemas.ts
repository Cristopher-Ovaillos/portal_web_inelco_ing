import { z } from 'zod';

// los nombres de los campos son los mismos que espera la API: asi un error 400 por campo cae en el campo correcto
export const consultaComercialSchema = z.object({
  guest_nombre: z.string().trim().min(1, 'Ingresá tu nombre').max(100, 'Máximo 100 caracteres'),
  guest_email: z.email('Ingresá un correo válido').max(150, 'Máximo 150 caracteres'),
  guest_telefono: z.string().trim().max(50, 'Máximo 50 caracteres'),
  //el select entrega texto: se pasa a numero justo antes de mandar
  topico_id: z.string().min(1, 'Elegí un tema'),
  descripcion: z.string().trim().min(1, 'Contanos qué necesitás').max(2000, 'Máximo 2000 caracteres'),
});

export type ConsultaComercialForm = z.infer<typeof consultaComercialSchema>;
