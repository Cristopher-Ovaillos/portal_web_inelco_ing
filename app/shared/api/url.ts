// arma la direccion con sus ?parametros. los vacios no se mandan: un filtro sin elegir no filtra
export function armarUrl(base: string, parametros: Record<string, string | number | boolean | undefined | null>) {
  const busqueda = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor === undefined || valor === null || valor === '') {
      continue;
    }
    busqueda.set(clave, String(valor));
  }
  const texto = busqueda.toString();
  if (texto === '') {
    return base;
  }
  return `${base}?${texto}`;
}
