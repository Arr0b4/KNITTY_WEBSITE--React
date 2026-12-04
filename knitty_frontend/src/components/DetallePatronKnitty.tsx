import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addFavorite, getFavorites, getPattern, mediaUrl, removeFavorite, type Pattern } from '../api/knitty';
import { obtenerSesion } from '../services/authKnitty';
import { getPatternDisplayName } from '../utils/patternPresentation';
import '../../styles/ComunidadKnitty.css';

export default function DetallePatronKnitty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signedIn = Boolean(obtenerSesion());

  useEffect(() => {
    if (!id) return;
    getPattern(Number(id)).then(setPattern).catch(e => setError(String(e.message)));
    if (signedIn) getFavorites().then(list => setSaved(list.some(p => p.id === Number(id)))).catch(() => undefined);
  }, [id, signedIn]);

  async function toggleFavorite() {
    if (!signedIn) { navigate('/login'); return; }
    if (!pattern || busy) return;
    setBusy(true);setError('');
    try { if (saved) await removeFavorite(pattern.id); else await addFavorite(pattern.id); setSaved(!saved); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save your pattern.'); }
    finally { setBusy(false); }
  }
  if (error && !pattern) return <section className="knitty-catalogo" role="alert">{error}</section>;
  if (!pattern) return <section className="knitty-catalogo" role="status">Loading pattern…</section>;
  const guide = mediaUrl(pattern.guiaUrl);
  const nombreVisible = getPatternDisplayName(pattern);
  const isImageOnly = pattern.descripcion?.includes('no written guide supplied') ?? false;
  return <section className="knitty-catalogo knitty-detail">
    <div className="knitty-catalogo__encabezado"><div><p className="knitty-catalogo__etiqueta"><Link to="/catalog">KNITTY / PATTERNS</Link> / {pattern.categoria}</p><h1>{nombreVisible}</h1></div></div>
    <div className="knitty-detail__layout">
      <img className="knitty-detail__image" src={mediaUrl(pattern.imagenUrl)} alt={nombreVisible}/>
      <div className="knitty-detail__content">
        <p className="knitty-catalogo__etiqueta">FREE CROCHET PATTERN</p>
        <p>{pattern.descripcion}</p>
        <p>Shared by <Link to={`/profiles/${pattern.autorId}`}>{pattern.autor}</Link></p>
        <div className="knitty-detail__actions">
          <button type="button" className="knitty-action" onClick={toggleFavorite} disabled={busy} aria-pressed={saved} aria-label={saved ? 'Remove from saved patterns' : 'Save pattern'}>{saved ? '♥ SAVED' : '♡ SAVE PATTERN'}</button>
          {guide && <a className="knitty-action knitty-action--primary" href={guide} target="_blank" rel="noopener noreferrer">{isImageOnly ? "VIEW DESIGN IMAGE ↗" : "STEP BY STEP GUIDE ↗"}</a>}
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="knitty-detail__note">All patterns are free. Sign in to keep your favorites on your account.</p>
      </div>
    </div>
  </section>;
}
