# Portal web Inelco Ingeniería

Portal de consultas para clientes, técnicos, supervisión y administración. La página pública recibe consultas comerciales; las áreas privadas usan Auth0 para iniciar sesión y el gateway para obtener identidad y permisos de Inelco.

## Desarrollo

1. Copiar `.env.example` a `.env` y configurar las URL de las tres APIs, el dominio, el cliente y la audiencia de Auth0.
2. Ejecutar `npm install` y `npm run dev`.
3. Comprobar tipos con `npm run typecheck` y generar el artefacto con `npm run build`.

El portal requiere las APIs de users, tickets y chat para probar los recorridos completos. El diseño contempla respuestas de IA, adjuntos y avisos incluso cuando las integraciones correspondientes todavía no están disponibles: una falla de esas integraciones debe comunicarse como tal, sin fingir que se completó la acción.

## Organización

- `app/shared`: configuración, sesión, comunicación HTTP, navegación y controles compartidos.
- `app/modules`: páginas y lógica por tarea de producto. Los hooks de API conservan los nombres de filtros y cuerpos de las rutas de cada servicio.
- `app/routes.ts`: rutas públicas y privadas.
- `app/shared/theme/theme.ts` y `app/app.css`: colores, controles y estructura visual. Cada pantalla define la disposición de su información y sus acciones.

Las opciones de navegación se derivan de los permisos recibidos en `/auth/me`. Esa visibilidad ayuda a usar la aplicación; la autorización de cada operación corresponde a la API.

## Criterios de producto

- Un cliente encuentra sus casos por descripción, tópico, prioridad y estado, y entra al detalle para conversar o seguir una solución.
- Quien atiende trabaja desde una cola con asignadas, en espera y cerradas; quien supervisa ve primero las consultas sin asignar.
- La página de equipo administra permisos directos y especialidades. “Gerente” y “administrador” describen responsabilidades en el contrato, pero no son roles persistidos en el modelo de users. Por eso la interfaz muestra capacidades concretas.
- El alta de una consulta técnica y la conversación son pasos distintos. Las fotos se agregan en la sala, de acuerdo con el contrato actual.

Los wireframes, las historias y el contrato de referencia se encuentran en `02_proyecto_propio` del repositorio de documentación de Inelco. Ante una discrepancia, contrastar también el código vigente de cada API.
