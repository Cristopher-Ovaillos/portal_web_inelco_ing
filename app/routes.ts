import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

// cada url apunta a la pagina de su modulo (screaming architecture). todo lo que esta dentro de layout
// se dibuja en el outlet de AppLayout, que pone la barra oscura. route(url, archivo) une la url con su pagina.
// las pantallas que piden sesion van dentro de RequiereSesion, que las deja pasar solo con la sesion iniciada
export default [
  layout('shared/layout/AppLayout.tsx', [
    index('modules/invitados/pages/InicioPage.tsx'),
    route('conversacion/:codigo', 'modules/invitados/pages/ConversacionInvitadoPage.tsx'),
    layout('shared/layout/RequiereSesion.tsx', [
      route('consultas', 'modules/consultas/pages/MisConsultasPage.tsx'),
      route('consultas/nueva', 'modules/consultas/pages/CrearConsultaPage.tsx'),
      route('consultas/:id', 'modules/consultas/pages/DetalleConsultaPage.tsx'),
      route('dashboard', 'modules/reportes/pages/DashboardPage.tsx'),
      route('soluciones', 'modules/soluciones/pages/SolucionesPage.tsx'),
      route('equipo', 'modules/equipo/pages/EquipoPage.tsx'),
      route('clientes', 'modules/clientes/pages/ClientesPage.tsx'),
      route('catalogos', 'modules/catalogos/pages/CatalogosPage.tsx'),
      route('perfil', 'modules/perfil/pages/PerfilPage.tsx'),
      route('supervision', 'modules/consultas/pages/SupervisionPage.tsx'),
      route('cola', 'modules/consultas/pages/ColaPage.tsx'),
      route('resueltas', 'modules/consultas/pages/ResueltasPage.tsx'),
      route('calificaciones', 'modules/reportes/pages/CalificacionesPage.tsx'),
    ]),
  ]),
] satisfies RouteConfig;
