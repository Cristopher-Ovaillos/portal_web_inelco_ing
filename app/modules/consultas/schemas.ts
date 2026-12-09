import { z } from 'zod';

// los nombres de los campos son los de la API: un error 400 por campo cae en el campo correcto
export const consultaSchema = z
  .object({
    tipo: z.enum(['tecnica', 'comercial']),
    // en el MER es el identificador del sistema en el sistema externo: no hay una lista de donde elegirlo
    sistema_externo_id: z.string().trim().max(100, 'Máximo 100 caracteres'),
    //el select entrega texto: se pasa a numero justo antes de mandar
    topico_id: z.string().min(1, 'Elegí un tópico'),
    descripcion: z.string().trim().min(1, 'Contanos qué pasa').max(2000, 'Máximo 2000 caracteres'),
  })
  .superRefine((valores, contexto) => {
    // el sistema afectado solo lo piden las tecnicas
    if (valores.tipo === 'tecnica' && valores.sistema_externo_id === '') {
      contexto.addIssue({ code: 'custom', path: ['sistema_externo_id'], message: 'Indicá el sistema afectado' });
    }
  });

export type ConsultaForm = z.infer<typeof consultaSchema>;
