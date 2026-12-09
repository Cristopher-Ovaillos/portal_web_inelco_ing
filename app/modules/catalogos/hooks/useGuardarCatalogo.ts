import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicios } from '../../../shared/api/httpClient';
import { useApi } from '../../../shared/api/useApi';

type Catalogo = 'topicos' | 'prioridades' | 'especialidades';

// alta (sin id) o edicion (con id) de un elemento del catalogo. los topicos y las prioridades viven en tickets
// y las especialidades en users. despues de guardar se renuevan los tres catalogos: un topico depende de los otros dos
export function useGuardarCatalogo(catalogo: Catalogo, id?: number) {
  const api = useApi();
  const cache = useQueryClient();
  let servicio = servicios.tickets;
  if (catalogo === 'especialidades') {
    servicio = servicios.users;
  }

  return useMutation({
    mutationFn: (cuerpo: object) => {
      if (id === undefined) {
        return api.post(`${servicio}/${catalogo}`, cuerpo);
      }
      return api.put(`${servicio}/${catalogo}/${id}`, cuerpo);
    },
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['topicos'] });
      cache.invalidateQueries({ queryKey: ['prioridades'] });
      cache.invalidateQueries({ queryKey: ['especialidades'] });
    },
  });
}
