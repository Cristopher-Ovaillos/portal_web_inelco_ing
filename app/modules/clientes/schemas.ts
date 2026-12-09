import { z } from 'zod';

// los nombres de los campos son los del cuerpo de la API (usuario, cliente): un error 400 por campo cae en el campo correcto
export const clienteSchema = z.object({
  usuario: z.object({
    email: z.email('Ingresá un email válido, por ejemplo nombre@empresa.com.ar'),
    nombre_completo: z.string().trim().min(1, 'El nombre del contacto es obligatorio').max(150, 'Máximo 150 caracteres'),
    telefono: z.string().max(50, 'Máximo 50 caracteres'),
  }),
  cliente: z.object({
    razon_social: z.string().trim().min(1, 'La razón social es obligatoria').max(150, 'Máximo 150 caracteres'),
    direccion: z.string().max(255, 'Máximo 255 caracteres'),
    contacto_adicional: z.string().max(150, 'Máximo 150 caracteres'),
    info_comercial: z.string(),
  }),
});

export type ClienteForm = z.infer<typeof clienteSchema>;
