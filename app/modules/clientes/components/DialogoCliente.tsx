import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { CampoTexto } from '../../../shared/components/CampoTexto';
import { aplicarErroresServidor } from '../../../shared/forms/aplicarErroresServidor';
import { useCrearCliente, useEditarCliente } from '../hooks/useClientes';
import { clienteSchema, type ClienteForm } from '../schemas';
import type { Cliente } from '../types';

interface Props {
  // con un cliente se edita; sin el se da de alta uno nuevo
  cliente?: Cliente;
  alCerrar: () => void;
}

export function DialogoCliente({ cliente, alCerrar }: Props) {
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const crear = useCrearCliente();
  const editar = useEditarCliente();

  const { control, handleSubmit, setError } = useForm<ClienteForm>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      usuario: { email: cliente?.email ?? '', nombre_completo: cliente?.nombre_completo ?? '', telefono: cliente?.telefono ?? '' },
      cliente: {
        razon_social: cliente?.razon_social ?? '',
        direccion: cliente?.direccion ?? '',
        contacto_adicional: cliente?.contacto_adicional ?? '',
        info_comercial: cliente?.info_comercial ?? '',
      },
    },
  });

  const guardar = handleSubmit(async (valores) => {
    setErrorGeneral(null);
    try {
      if (cliente) {
        await editar.mutateAsync({ original: cliente, form: valores });
      } else {
        await crear.mutateAsync(valores);
      }
      alCerrar();
    } catch (error) {
      // un 409 no trae errores por campo, pero el unico dato que puede repetirse es el email
      setErrorGeneral(aplicarErroresServidor(error, setError, 'No se pudo guardar el cliente.'));
    }
  });

  const enviando = crear.isPending || editar.isPending;

  return (
    <Dialog open onClose={enviando ? undefined : alCerrar} fullWidth maxWidth="md" aria-labelledby="titulo-cliente">
      <DialogTitle id="titulo-cliente">{cliente ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
      <form onSubmit={guardar} noValidate>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
            <CampoTexto name="cliente.razon_social" control={control} label="Razón social" required autoComplete="organization" />
            <CampoTexto name="usuario.nombre_completo" control={control} label="Nombre del contacto" required autoComplete="name" />
            <CampoTexto name="usuario.telefono" control={control} label="Teléfono" autoComplete="tel" />
          </Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <CampoTexto
              name="usuario.email"
              control={control}
              label="Email"
              type="email"
              required
              disabled={cliente !== undefined}
              ayuda={cliente ? undefined : 'Con este email inicia sesión.'}
            />
            <CampoTexto name="cliente.contacto_adicional" control={control} label="Contacto adicional" />
          </Box>
          <CampoTexto name="cliente.direccion" control={control} label="Dirección" />
          <CampoTexto name="cliente.info_comercial" control={control} label="Información comercial" multiline minRows={3} placeholder="Contrato, tipo de servicio" />
          {errorGeneral && <Alert severity="error">{errorGeneral}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={alCerrar} disabled={enviando}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={enviando}>{cliente ? 'Guardar' : 'Crear cliente'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
