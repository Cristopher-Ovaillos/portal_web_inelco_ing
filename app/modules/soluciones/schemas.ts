import { z } from 'zod';

// los nombres de los campos son los de la API: un error 400 por campo cae en el campo correcto
export const solucionSchema = z.object({
  descripcion: z.string().trim().min(1, 'Escribí la solución'),
  tipo: z.enum(['temporal', 'definitiva', 'parche'], 'Elegí el tipo de solución'),
});

export type SolucionForm = z.infer<typeof solucionSchema>;

export const tiposSolucion = [
  { valor: 'temporal', texto: 'Temporal' },
  { valor: 'definitiva', texto: 'Definitiva' },
  { valor: 'parche', texto: 'Parche' },
];
