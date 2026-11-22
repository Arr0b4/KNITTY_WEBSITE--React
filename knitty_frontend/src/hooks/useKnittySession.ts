import { useEffect, useState } from 'react';
import { obtenerSesion, SESION_CAMBIADA } from '../services/authKnitty';


export default function useKnittySession() {
  const [sesion, setSesion] = useState(obtenerSesion);

  useEffect(() => {
    const actualizarSesion = () => setSesion(obtenerSesion());
    window.addEventListener(SESION_CAMBIADA, actualizarSesion);
    return () => window.removeEventListener(SESION_CAMBIADA, actualizarSesion);
  }, []);

  return sesion;
}
