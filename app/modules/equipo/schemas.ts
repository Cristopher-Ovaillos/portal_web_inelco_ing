import { z } from 'zod';

// los nombres de los campos son los del cuerpo de la API (usuario, empleado): un error 400 por campo cae en el campo correcto.
// permisos y especialidades no viajan en el alta: se asignan con pedidos aparte despues de crear al empleado
export const empleadoSchema = z.object({
  usuario: z.object({
    email: z.email('Ingresá un email válido, por ejemplo nombre@inelco.com.ar'),
    nombre_completo: z.string().trim().min(1, 'El nombre es obligatorio').max(150, 'Máximo 150 caracteres'),
    telefono: z.string().max(50, 'Máximo 50 caracteres'),
  }),
  empleado: z.object({
    estado: z.enum(['activo', 'licencia', 'baja']),
    fecha_ingreso: z.iso.date('Ingresá una fecha válida'),
  }),
  permisos: z.array(z.string()),
  // ids de especialidad como texto, porque los chips trabajan con texto
  especialidades: z.array(z.string()),
});

export type EmpleadoForm = z.infer<typeof empleadoSchema>;

export const estadosEmpleo = [
  { valor: 'activo', texto: 'Activo' },
  { valor: 'licencia', texto: 'De licencia' },
  { valor: 'baja', texto: 'De baja' },
];
