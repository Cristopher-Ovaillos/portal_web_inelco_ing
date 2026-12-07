/**
 * orden es: datos fijos->titulos->el dibujado
 */

/**
 * outlet es el huevo donde se pinta la pagina activa
 * navlink es un enlace que sabe siu apunta a la pagina actual | link no se usa porq no sabe la pagina activa
 *      necesitamos saber la pagina actual porque sirve para marcarlo asi saber donde estoy parado
 * useMatches devuelve las rutas activas
 *
 *
 * MUI: traigo box y typography
 *  tambien esta AppBar, Toolbar pero ya tiene sus propias caracteristicas
 */

import { NavLink, Outlet, useMatches } from "react-router";
import { Box, Typography } from "@mui/material";
import { boolean } from "zod";
import BotonSesion from "../components/BotonSesion";

type Handle = { titulo?: string }; //evitamos q las paginas definan sin un tipo, define lo que vamos a esperar de cada pagina
//mas q nada porque reactrouter lo tiparia como unknown.

const enlaces = [
  { to: "/consultas/nueva", texto: "Nueva consulta" },
  { to: "/clientes/nuevo", texto: "Alta de cliente" },
  { to: "/equipo", texto: "Gestión de equipo" },
];

export default function AppLayout() {
  //useMatches deveuvle las rutas activas ordenadas de la raiz a la mas profunda, pero hacemos reverse porque la mas profunda es la que buscamos
  //lo que hace useMatches es hacer una copia, asi que solo hacemos reverse de esa no mas

  //navlink agrega aria current page 
  const titulo =
    [...useMatches()]
      .reverse()
      .map((m) => (m.handle as Handle | undefined)?.titulo)
      .find(Boolean) ?? "Portal de Soporte";

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component="header"
        sx={{
          bgcolor: "#1A1A1A",
          color: "#FFFFFF",
          minHeight: 56,
          px: 2,
          display: "flex",
          alignItems: "center",
          gap: 3,
          flexWrap: "wrap",
        }}
      >
        <NavLink to="/" aria-label="Inelco Ingeniería, ir al inicio">
          <Box
            component="img"
            src="/inelco_logo_header.svg"
            alt=""
            sx={{ height: 24, display: "block" }}
          />
        </NavLink>
        <Typography component="h1" sx={{ fontSize: 16, fontWeight: 600 }}>
          {titulo}
        </Typography>
        <Box
          component="nav"
          aria-label="Menú principal"
          sx={{ ml: "auto", display: "flex", gap: 2 }}
        >
          {enlaces.map((e) => (
            <Box
              key={e.to}
              component={NavLink}
              to={e.to}
              sx={{
                color: "#FFFFFF",
                textDecoration: "none",
                fontSize: 14,
                py: 0.5,
                borderBottom: "2px solid transparent",
                "&.active": { borderColor: "primary.main", fontWeight: 700 },
              }}
            >
              {e.texto}
            </Box>
          ))}
        </Box>
        {/* el nav tiene ml auto y se va a la derecha, el boton de sesion queda pegado a su lado */}
        <BotonSesion />
      </Box>
      <Box component="main" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1000 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
//outlet donde va el contenido activo