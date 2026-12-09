import { useAuth0 } from '@auth0/auth0-react';
import { http } from './httpClient';

// cada pedido de una persona con sesion lleva su token en la cabecera Authorization.
// getAccessTokenSilently devuelve el token guardado y solo pide otro a auth0 cuando venció.
// los pedidos sin sesion (el invitado) usan http directo, sin pasar por aca
export function useApi() {
  const { getAccessTokenSilently } = useAuth0();

  async function pedir<T>(metodo: string, url: string, cuerpo?: unknown) {
    const token = await getAccessTokenSilently();
    let body: string | undefined = undefined;
    if (cuerpo !== undefined) {
      body = JSON.stringify(cuerpo);
    }
    return http<T>(url, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}` },
      body: body,
    });
  }

  return {
    pedir: pedir,
    get: <T>(url: string) => pedir<T>('GET', url),
    post: <T>(url: string, cuerpo?: unknown) => pedir<T>('POST', url, cuerpo),
    put: <T>(url: string, cuerpo?: unknown) => pedir<T>('PUT', url, cuerpo),
    patch: <T>(url: string, cuerpo?: unknown) => pedir<T>('PATCH', url, cuerpo),
    delete: <T>(url: string) => pedir<T>('DELETE', url),
  };
}

export type Api = ReturnType<typeof useApi>;
