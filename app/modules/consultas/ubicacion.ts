export interface Ubicacion {
  latitud: number;
  longitud: number;
}

// pide la ubicacion al navegador. si la persona no da permiso o no hay señal la consulta sigue sin ella:
// la ubicacion solo sirve para guardar el clima del lugar
export function obtenerUbicacion(): Promise<Ubicacion | undefined> {
  return new Promise((resolver) => {
    if (!navigator.geolocation) {
      resolver(undefined);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (posicion) => resolver({ latitud: posicion.coords.latitude, longitud: posicion.coords.longitude }),
      () => resolver(undefined),
      { timeout: 8000 },
    );
  });
}
