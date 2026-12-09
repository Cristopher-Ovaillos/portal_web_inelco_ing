import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError, servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';
import type { EmpleadoForm } from '../schemas';
import type { Empleado } from '../types';

// guardar un empleado son varios pedidos: no hay uno que reciba todo junto.
// la clave empieza con 'empleados' para renovar la lista y tambien los nombres que usan las consultas

export function useCrearEmpleado() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (form: EmpleadoForm) => {
      const cuerpo = {
        usuario: { ...form.usuario, telefono: form.usuario.telefono === '' ? undefined : form.usuario.telefono },
        empleado: form.empleado,
      };
      const creado = await api.post<Empleado>(`${servicios.users}/empleados`, cuerpo);
      const id = creado.data.id;

      // si falla aca el empleado ya existe: se avisa para que complete lo que falta desde la lista
      try {
        if (form.permisos.length > 0) {
          await api.post(`${servicios.users}/empleados/${id}/permisos`, { permisos: form.permisos });
        }
        for (const especialidad of form.especialidades) {
          await api.post(`${servicios.users}/empleados/${id}/especialidades`, { especialidad_id: Number(especialidad) });
        }
      } catch {
        throw new ApiError(0, 'El empleado se creó, pero no se pudieron guardar todos sus permisos y especialidades. Abrilo desde la lista para completarlos.');
      }
      return creado.data;
    },
    onSettled: () => cache.invalidateQueries({ queryKey: ['empleados'] }),
  });
}

// recibe el empleado como estaba para saber que cambio: los permisos y las especialidades se comparan contra el
export function useEditarEmpleado() {
  const api = useApi();
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async ({ original, form }: { original: Empleado; form: EmpleadoForm }) => {
      await api.put(`${servicios.users}/empleados/${original.id}`, form.empleado);
      await api.put(`${servicios.users}/usuarios/${original.usuario_id}`, {
        nombre_completo: form.usuario.nombre_completo,
        telefono: form.usuario.telefono === '' ? null : form.usuario.telefono,
      });

      // los permisos se reemplazan completos
      const antes = [...original.permisos].sort().join(',');
      const ahora = [...form.permisos].sort().join(',');
      if (antes !== ahora && form.permisos.length > 0) {
        await api.post(`${servicios.users}/empleados/${original.id}/permisos`, { permisos: form.permisos });
      }

      // las especialidades se suman o se quitan de a una
      const tenia = original.especialidades.map((especialidad) => String(especialidad.id));
      for (const especialidad of form.especialidades.filter((id) => !tenia.includes(id))) {
        await api.post(`${servicios.users}/empleados/${original.id}/especialidades`, { especialidad_id: Number(especialidad) });
      }
      for (const especialidad of tenia.filter((id) => !form.especialidades.includes(id))) {
        await api.delete(`${servicios.users}/empleados/${original.id}/especialidades/${especialidad}`);
      }
    },
    onSettled: () => cache.invalidateQueries({ queryKey: ['empleados'] }),
  });
}
