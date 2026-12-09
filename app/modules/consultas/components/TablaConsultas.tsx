import { Link } from 'react-router';
import { Link as EnlaceMui, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { EtiquetaEstado, EtiquetaPrioridad } from '../../../shared/components/Etiqueta';
import { formatearFecha, tiempoDesde } from '../../../shared/formato';
import { NombreCliente } from '../../clientes/components/NombreCliente';
import type { Consulta } from '../types';

interface Props {
  consultas: Consulta[];
  // nombre de cada tecnico segun su id de empleado
  tecnicos?: Record<string, string>;
  // cada lista muestra las columnas que le sirven: el cliente no necesita verse a si mismo
  conCliente?: boolean;
  conTecnico?: boolean;
  // cuanto lleva esperando sin que nadie la tome
  conEspera?: boolean;
  // lo que se puede hacer con cada fila, a la derecha (por ejemplo tomar la consulta)
  accion?: (consulta: Consulta) => React.ReactNode;
}

export function TablaConsultas({ consultas, tecnicos = {}, conCliente = false, conTecnico = true, conEspera = false, accion }: Props) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1, overflowX: 'auto' }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Consulta</TableCell>
            {conCliente && <TableCell>Cliente</TableCell>}
            <TableCell>Prioridad</TableCell>
            <TableCell>Estado</TableCell>
            {conTecnico && <TableCell>Técnico</TableCell>}
            <TableCell>{conEspera ? 'Espera' : 'Creada'}</TableCell>
            {accion && <TableCell align="right">Acción</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {consultas.map((consulta) => {
            let tecnico = '—';
            if (consulta.empleado_id) {
              tecnico = tecnicos[consulta.empleado_id] ?? '—';
            }
            let cuando = formatearFecha(consulta.fecha_creacion);
            if (conEspera) {
              cuando = tiempoDesde(consulta.fecha_creacion);
            }
            return (
              <TableRow key={consulta.id} hover>
                <TableCell sx={{ minWidth: 220, maxWidth: 340 }}>
                  <EnlaceMui component={Link} to={`/consultas/${consulta.id}`} underline="hover" color="primary.dark" sx={{ fontWeight: 600 }}>
                    #{consulta.id} · {consulta.topico_nombre}
                  </EnlaceMui>
                  <span style={{ display: 'block', color: '#5B656D', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={consulta.descripcion}>
                    {consulta.descripcion}
                  </span>
                </TableCell>
                {conCliente && (
                  <TableCell><NombreCliente clienteId={consulta.cliente_id} invitado={consulta.guest_nombre} /></TableCell>
                )}
                <TableCell><EtiquetaPrioridad nombre={consulta.prioridad_nombre} /></TableCell>
                <TableCell><EtiquetaEstado estado={consulta.estado} /></TableCell>
                {conTecnico && <TableCell>{tecnico}</TableCell>}
                <TableCell>{cuando}</TableCell>
                {accion && <TableCell align="right">{accion(consulta)}</TableCell>}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
