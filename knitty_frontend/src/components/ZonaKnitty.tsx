import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cerrarSesion, obtenerSesion } from '../services/authKnitty';
import { deletePattern, getFavorites, getProfile, type Pattern, type Profile } from '../api/knitty';
import dashboardImage from '../assets/images/Dashboard.webp';
import '../../styles/Dashboard.css';
import { getPatternDisplayName } from '../utils/patternPresentation';

function ListaDisenos({ titulo, disenos, onDelete, deletingId }: {
  titulo: string;
  disenos: Pattern[];
  onDelete?: (id: number) => void;
  deletingId?: number | null;
}) {
  return <div className="knitty-cuenta__coleccion">
    <h2 className="dashboard__section-title">{titulo}</h2>
    {disenos.length ? <ul>{disenos.map((diseno) => <li key={diseno.id}>
      <Link to={`/patterns/${diseno.id}`}>{getPatternDisplayName(diseno)}</Link>
      {onDelete && <button className="knitty-delete-pattern" type="button"
        onClick={() => onDelete(diseno.id)} disabled={deletingId === diseno.id}
        aria-label={`Delete ${getPatternDisplayName(diseno)}`}>
        {deletingId === diseno.id ? 'DELETING…' : 'DELETE'}
      </button>}
    </li>)}</ul>
      : <p className="knitty-cuenta__vacio">Todavía no tienes diseños en este apartado.</p>}
  </div>;
}

export default function ZonaKnitty() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [favorites, setFavorites] = useState<Pattern[]>([]);
  const session = obtenerSesion();
  const [mensaje, setMensaje] = useState('Comprobando tu sesión…');
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const user = obtenerSesion()?.usuario;
    if (!user) { setMensaje('Log in to view your account.'); return; }
    Promise.all([getProfile(user.id), getFavorites()])
      .then(([p,f]) => {setProfile(p);setFavorites(f);setMensaje('');})
      .catch(e => setMensaje(e instanceof Error ? e.message : 'Could not load your account.'));
  }, []);

  async function borrarDiseno(id: number): Promise<void> {
    if (!profile || deletingId !== null) return;
    const design = profile.patrones.find(p => p.id === id);
    if (!design || !window.confirm(`Delete “${getPatternDisplayName(design)}” from KNITTY?`)) return;
    setDeletingId(id);
    setMensaje('');
    try {
      await deletePattern(id);
      setProfile(prev => prev ? { ...prev, patrones: prev.patrones.filter(p => p.id !== id) } : prev);
      setFavorites(prev => prev.filter(p => p.id !== id));
      setMensaje('Pattern deleted from the community.');
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : 'Could not delete the pattern.');
    } finally { setDeletingId(null); }
  }

  async function salir(): Promise<void> {
    if (cerrandoSesion) return;
    setCerrandoSesion(true);
    try {
      await cerrarSesion();
    } catch {
      
    } finally {
      navigate('/', { replace: true });
    }
  }

  return (
    <section className="dashboard knitty-cuenta">
      <div className="knitty-cuenta__layout">
        <div className="knitty-cuenta__contenido">
          <p className="dashboard__section-title">KNITTY / MY ACCOUNT</p>
          <h1 className="dashboard__page-title">{profile ? `Hello, ${profile.nickname}` : 'My account'}</h1>
          {obtenerSesion() && <p className="knitty-cuenta__sesion" role="status">✓ You are signed in to KNITTY</p>}
          {!profile ? <><p role="status" className="dashboard__status-err">{mensaje}</p><Link to="/login">Log in</Link></> : <>
            <p role="status" className="knitty-cuenta__mensaje">{mensaje || (location.state as { mensaje?: string } | null)?.mensaje || session?.usuario.email}</p>
            <div className="knitty-cuenta__estadisticas">
              <div><span>Saved patterns</span><strong>{favorites.length}</strong></div>
              <div><span>Shared designs</span><strong>{profile.patrones.length}</strong></div>
            </div>
            <div className="knitty-cuenta__listas">
              <ListaDisenos titulo="Saved patterns" disenos={favorites} />
              <ListaDisenos titulo="My published patterns" disenos={profile.patrones} onDelete={id => { void borrarDiseno(id); }} deletingId={deletingId} />
            </div>
            <p className="knitty-cuenta__nota">Every pattern on KNITTY is free to explore and download.</p>
            <div className="dashboard__actions">
              <Link className="dashboard__button" to="/catalog">Explore patterns</Link>
              <Link className="dashboard__button" to="/publish">Share a pattern</Link>
              <Link className="dashboard__button" to={`/profiles/${profile.id}`}>Public profile</Link>
              <button className="dashboard__button dashboard__button--primary" type="button" onClick={() => { void salir(); }} disabled={cerrandoSesion}>Log out</button>
            </div>
          </>}
        </div>
        <div className="knitty-cuenta__imagen"><img src={dashboardImage} alt="" aria-hidden="true" /></div>
      </div>
    </section>
  );
}
