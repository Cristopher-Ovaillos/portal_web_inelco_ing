/**
 * boton de sesion. usa useAuth0, el hook de la libreria de auth0 que devuelve el estado de la sesion.
 * el boton tiene tres caras: cargando, sin sesion y con sesion.
 *
 * lo de isLoading: cuando la persona inicia sesion, auth0 la devuelve al portal con un codigo en la url
 * (algo como ?code=abc123&state=xyz). ese codigo todavia no es la sesion: hay que canjearlo por los tokens,
 * y eso tarda un instante porque es un pedido a auth0. mientras tanto no sabemos si hay sesion o no.
 * sin isLoading el boton miraria isAuthenticated apenas carga la pagina, veria false y mostraria
 * "Iniciar sesión" aunque la persona acabe de iniciar sesion. isLoading es el "esperá, todavia no se".
 */
import { useAuth0 } from "@auth0/auth0-react";
import { Box, Button, Typography } from "@mui/material";

export default function BotonSesion() {
  //useAuth0 es un hook: lee lo que reparte el Auth0Provider de root.tsx por contexto, por eso anda en cualquier componente de adentro sin pasarle nada por props.
  //devuelve un objeto grande y yo saco solo lo que uso (desestructuracion):
  //- isLoading: la libreria todavia esta averiguando si hay sesion
  //- isAuthenticated: true si ya hay sesion iniciada
  //- user: los datos de la persona (email, nombre, etc). sin sesion es undefined
  //- error: si algo falla al volver de auth0 queda aca
  //- loginWithRedirect y logout: las dos acciones
  const { isLoading, isAuthenticated, user, error, loginWithRedirect, logout } = useAuth0();

  //el orden de los if importa. primero cargando, despues error y recien despues sin sesion / con sesion.
  //el canje del code por los tokens es lo de PKCE, y recien cuando termina isLoading pasa a false.
  if (isLoading) {
    return <Typography sx={{ fontSize: 14 }}>Cargando sesión…</Typography>;
  }

  //sin este if un error de auth0 pasaria desapercibido y el boton quedaria como si no hubiera pasado nada
  if (error) {
    return <Typography sx={{ fontSize: 14 }}>No se pudo iniciar sesión: {error.message}</Typography>;
  }

  //loginWithRedirect manda el navegador a la pagina de login de auth0, que la aloja auth0 y no nosotros: la contraseña se escribe ahi y nunca pasa por el portal.
  //la flecha () => es a proposito. si le paso loginWithRedirect directo, react le da el evento del click como argumento y la funcion espera opciones, no un evento.
  if (!isAuthenticated) {
    return (
      <Button variant="contained" size="small" onClick={() => loginWithRedirect()}>
        Iniciar sesión
      </Button>
    );
  }

  //con sesion mostramos el email. user?.email lleva ?. porque user puede ser undefined y typescript lo exige: si es undefined devuelve undefined en vez de romper.
  //logout manda a auth0 a cerrar la sesion y despues vuelve a returnTo. window.location.origin es protocolo + dominio + puerto (http://localhost:5173), sin ruta.
  //ojo: returnTo tiene que estar cargada en Allowed Logout URLs de la aplicacion en auth0, si no rechaza el cierre.
  //color="inherit" porque el encabezado es oscuro: el boton outlined por defecto usa el color primario, asi toma el blanco del header.
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Typography sx={{ fontSize: 14 }}>{user?.email}</Typography>
      <Button
        variant="outlined"
        size="small"
        color="inherit"
        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
      >
        Cerrar sesión
      </Button>
    </Box>
  );
}
