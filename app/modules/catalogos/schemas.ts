import { z } from 'zod';

// los nombres de los campos son los del cuerpo de la API: un error 400 por campo cae en el campo correcto.
// los selects trabajan con texto: el id se convierte a numero al enviar, y '' en la especialidad es "sin especialidad"
export const topicoSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string(),
  prioridad_id: z.string().min(1, 'Elegí una prioridad'),
  especialidad_id: z.string(),
  activo: z.boolean(),
});

export type TopicoForm = z.infer<typeof topicoSchema>;

// las prioridades usan solo el nombre; la API les pide hasta 50 letras y lo avisa en el campo si se pasa
export const especialidadSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string(),
});

export type EspecialidadForm = z.infer<typeof especialidadSchema>;
