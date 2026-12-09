import type { Sesion } from '../session/useSesion';

type Tiene = (...codigos: string[]) => boolean;

export interface ItemMenu {
  to: string;
  texto: string;
  visible: (sesion: Sesion, tiene: Tiene) => boolean;
  // por defecto el item se marca activo en su ruta y en las que cuelgan de ella
  activoEn?: (ruta: string) => boolean;
}

// el orden es el del menu, y la primera opcion visible es la pantalla a la que se entra al iniciar sesion.
// esconder una opcion es comodidad: quien decide si se puede es la API
export const itemsMenu: ItemMenu[] = [
  {
    to: '/consultas',
    texto: 'Mis consultas',
    visible: (sesion) => sesion.tipo === 'cliente',
    activoEn: (ruta) => ruta.startsWith('/consultas') && ruta !== '/consultas/nueva',
  },
  {
    to: '/consultas/nueva',
    texto: 'Nueva consulta',
    visible: (sesion) => sesion.tipo === 'cliente',
    activoEn: (ruta) => ruta === '/consultas/nueva',
  },
  {
    to: '/dashboard',
    texto: 'Dashboard',
    visible: (_sesion, tiene) => tiene('VER_METRICAS'),
  },
  {
    to: '/supervision',
    texto: 'Todas las consultas',
    visible: (_sesion, tiene) => tiene('VER_TODAS_CONSULTAS'),
  },
  {
    to: '/cola',
    texto: 'Cola de trabajo',
    visible: (_sesion, tiene) => tiene('VER_CONSULTAS', 'ATENDER_COMERCIAL'),
  },
  {
    to: '/resueltas',
    texto: 'Resueltas',
    visible: (_sesion, tiene) => tiene('VER_CONSULTAS'),
  },
  {
    to: '/calificaciones',
    texto: 'Calificaciones',
    visible: (_sesion, tiene) => tiene('VER_CONSULTAS'),
  },
  {
    to: '/soluciones',
    texto: 'Soluciones',
    visible: (_sesion, tiene) => tiene('APROBAR_SOLUCION'),
  },
  {
    to: '/equipo',
    texto: 'Equipo',
    visible: (_sesion, tiene) => tiene('GESTIONAR_EQUIPO'),
  },
  {
    to: '/clientes',
    texto: 'Clientes',
    visible: (_sesion, tiene) => tiene('GESTIONAR_CLIENTES'),
  },
  {
    to: '/catalogos',
    texto: 'Catálogos',
    visible: (_sesion, tiene) => tiene('GESTIONAR_CATALOGOS', 'GESTIONAR_PRIORIDADES'),
  },
  {
    to: '/perfil',
    texto: 'Mi perfil',
    visible: () => true,
  },
];

export function menuDe(sesion: Sesion, tiene: Tiene) {
  return itemsMenu.filter((item) => item.visible(sesion, tiene));
}

// pantalla de entrada de cada persona: la primera del menu que puede ver
export function pantallaInicial(sesion: Sesion, tiene: Tiene) {
  return menuDe(sesion, tiene)[0].to;
}
