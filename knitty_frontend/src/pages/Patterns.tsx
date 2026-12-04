import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { addFavorite, getFavorites, getPattern, listPatterns, mediaUrl, removeFavorite, type Pattern } from '../api/knitty';
import useKnittySession from '../hooks/useKnittySession';
import gallery from './gallery.json';

export const CATEGORIES = ['Clothes', 'Complements', 'Plushies'];
export function PatternCard({ pattern, saved, onFavorite }: { pattern: Pattern; saved: boolean; onFavorite: (pattern: Pattern) => void }) {
  return <article className="pattern-card">
    <Link to={`/patterns/${pattern.id}`} aria-label={`View ${pattern.nombre}`}>
      <img src={mediaUrl(pattern.imagenUrl)} alt={pattern.nombre} loading="lazy" />
    </Link>
    <div className="pattern-card-info">
      <div className="row between"><span className="kicker">{pattern.categoria} · FREE</span>
        <button className={`heart ${saved ? 'selected' : ''}`} onClick={() => onFavorite(pattern)} aria-label={saved ? `Remove ${pattern.nombre} from saved` : `Save ${pattern.nombre}`} aria-pressed={saved}>{saved ? '♥' : '♡'}</button>
      </div>
      <h3><Link to={`/patterns/${pattern.id}`}>{pattern.nombre}</Link></h3>
      <Link className="author-link" to={`/users/${pattern.autorId}`}>by @{pattern.autor}</Link>
    </div>
  </article>;
}

export function useFavorites() {
  const session = useKnittySession();
  const [ids, setIds] = useState<number[]>([]);
  const navigate = useNavigate();
  useEffect(() => {
    if (!session) { setIds([]); return; }
    let live = true;
    getFavorites().then(items => { if (live) setIds(items.map(p => p.id)); }).catch(() => { if (live) setIds([]); });
    return () => { live = false; };
  }, [session]);
  async function toggle(pattern: Pattern) {
    if (!session) { navigate('/login'); return; }
    const had = ids.includes(pattern.id);
    try {
      if (had) await removeFavorite(pattern.id);
      else await addFavorite(pattern.id);
      setIds(previous => had ? previous.filter(id => id !== pattern.id) : [...previous, pattern.id]);
    } catch (e) { alert(e instanceof Error ? e.message : 'Could not save your pattern.'); }
  }
  return { ids, toggle };
}

export default function Patterns({ onlySaved = false }: { onlySaved?: boolean }) {
  const [items, setItems] = useState<Pattern[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useSearchParams();
  const { ids, toggle } = useFavorites();
  const session = useKnittySession();
  const category = query.get('category') || '';
  const search = query.get('search') || '';
  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = onlySaved ? (session ? getFavorites() : Promise.resolve([])) : listPatterns();
    load.then(data => { if (active) setItems(data); }).catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [onlySaved, session, ids.join(',')]);
  const shown = useMemo(() => items.filter(p => (!category || p.categoria === category) &&
      p.nombre.toLowerCase().includes(search.toLowerCase())), [items, category, search]);
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(query);
    if (value) next.set(key,value); else next.delete(key);
    setQuery(next);
  };
  return <section className="content-section">
    <div className="page-heading"><p className="kicker">KNITTY / {onlySaved ? 'YOUR COLLECTION' : 'PATTERNS'}</p>
      <h1>{onlySaved ? 'Saved designs' : category || 'Explore patterns'}</h1>
      <p>Free patterns and step-by-step guides for your next crochet project.</p>
    </div>
    {!onlySaved && <nav aria-label="Pattern categories" className="filter-tabs">
      {['', ...CATEGORIES].map(cat => <button key={cat} className={cat === category ? 'active' : ''} onClick={() => setFilter('category', cat)}>{cat || 'All patterns'}</button>)}
    </nav>}
    <form className="search-line" onSubmit={e=>e.preventDefault()} role="search">
      <label htmlFor="pattern-search">Search designs</label>
      <input id="pattern-search" value={search} onChange={e=>setFilter('search',e.target.value)} placeholder="Search crochet patterns..." />
      {search && <button type="button" className="text-button" onClick={()=>setFilter('search','')}>Clear</button>}
    </form>
    <p className="status" role="status">{loading ? 'Loading patterns…' : `${shown.length} pattern${shown.length === 1 ? '' : 's'} found`}</p>
    {error && <p className="error" role="alert">{error}</p>}
    {!loading && !error && shown.length===0 && <p className="empty">{onlySaved && !session ? <>Log in to save your favourite designs. <Link to="/login">Log in</Link></> : 'No matching patterns yet.'}</p>}
    <div className="pattern-grid">{shown.map(p=><PatternCard key={p.id} pattern={p} saved={ids.includes(p.id)} onFavorite={toggle} />)}</div>
    {!onlySaved && category && CATEGORIES.includes(category) && <section className="inspiration-gallery" aria-label={`${category} photo gallery`}>
      <h2 className="section-title">More {category.toLowerCase()} inspiration</h2>
      <p className="small-note">Photos from the KNITTY collection. Downloadable guides are in the patterns above.</p>
      <div className="gallery-grid">{gallery[category as keyof typeof gallery].map(src => <img key={src} src={mediaUrl(src)} alt={`${category} crochet inspiration`} loading="lazy" />)}</div>
    </section>}
  </section>;
}

export function PatternDetail() {
  const { id } = useParams();
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [error, setError] = useState('');
  const { ids, toggle } = useFavorites();
  useEffect(() => { getPattern(Number(id)).then(setPattern).catch(e=>setError(e.message)); },[id]);
  if (error) return <p className="content-section error">{error}</p>;
  if (!pattern) return <p className="content-section">Loading pattern…</p>;
  const guide = mediaUrl(pattern.guiaUrl);
  const isLocal = Boolean(pattern.guiaUrl?.startsWith('/'));
  return <section className="content-section detail-layout">
    <img className="detail-photo" src={mediaUrl(pattern.imagenUrl)} alt={pattern.nombre} />
    <div className="detail-content">
      <p className="kicker">{pattern.categoria} / FREE PATTERN</p>
      <h1>{pattern.nombre}</h1>
      <Link className="author-link" to={`/users/${pattern.autorId}`}>Design by @{pattern.autor}</Link>
      <p>{pattern.descripcion || 'A free crochet design to make at home.'}</p>
      <div className="detail-actions">
        <button className="btn btn-outline" onClick={()=>toggle(pattern)}>{ids.includes(pattern.id) ? '♥ Saved to your account' : '♡ Save this design'}</button>
        {guide && <a className="btn btn-primary" href={guide} target="_blank" rel="noopener noreferrer">Step by step guide ↗</a>}
        {isLocal && <a className="btn btn-outline" href={`${new URL(import.meta.env.VITE_API_URL || 'http://localhost:8080/api').origin}/api/community/download/${pattern.id}`}>Download pattern ↓</a>}
      </div>
      <p className="small-note">All patterns are free. The guide opens in a new tab; downloads are available for files hosted by KNITTY.</p>
    </div>
  </section>;
}
