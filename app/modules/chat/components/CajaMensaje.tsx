import { useState } from 'react';
import { Alert, Box, Button, TextField } from '@mui/material';
import { mensajeDeError } from '../../../shared/components/Estados';

// el texto se borra solo cuando el envio salio bien: si falla queda escrito para reintentar
export function CajaMensaje({ onEnviar }: { onEnviar: (texto: string) => Promise<unknown> }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    const limpio = texto.trim();
    if (limpio === '') {
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await onEnviar(limpio);
      setTexto('');
    } catch (fallo) {
      setError(mensajeDeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Box component="form" onSubmit={enviar} sx={{ borderTop: 1, borderColor: 'divider', p: 1.5 }}>
      {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Escribí un mensaje"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Escribir mensaje', maxLength: 2000 } }}
        />
        <Button type="submit" variant="contained" disabled={enviando || texto.trim() === ''}>
          Enviar
        </Button>
      </Box>
    </Box>
  );
}
