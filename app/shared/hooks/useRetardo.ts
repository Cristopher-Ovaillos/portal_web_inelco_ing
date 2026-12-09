import { useEffect, useState } from 'react';

// devuelve el valor recien despues de que dejo de cambiar. un buscador que pide en cada tecla
// gasta el limite de pedidos y recibe las respuestas desordenadas
export function useRetardo<T>(valor: T, milisegundos = 400) {
  const [retardado, setRetardado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setRetardado(valor), milisegundos);
    return () => clearTimeout(temporizador);
  }, [valor, milisegundos]);

  return retardado;
}
