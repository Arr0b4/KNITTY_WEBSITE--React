import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProfile, listCategories, publish, type Category, type Profile } from '../api/knitty';
import useKnittySession from '../hooks/useKnittySession';
import { PatternCard, useFavorites } from './Patterns';

export function ProfilePage({ own = false }: { own?: boolean }) {
  const session = useKnittySession();
  const id = useParams().id;
  const profileId = own ? session?.usuario.id : Number(id);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const { ids, toggle } = useFavorites();
  useEffect(() => {
    if (!profileId) return;
    getProfile(profileId).then(setProfile).catch(e => setError(e.message));
  }, [profileId]);
  if (own && !session) return <section className="content-section"><h1>Your profile</h1><p>Sign in to publish your crochet patterns.</p><Link className="btn btn-primary" to="/login">Log in</Link></section>;
  return <section className="content-section">
    <div className="page-heading"><p className="kicker">KNITTY / COMMUNITY</p>
      <h1>{profile ? `@${profile.nickname}` : 'Creator profile'}</h1><p>{profile?.bio || 'Sharing crochet designs with the community.'}</p>
      {own && <Link className="btn btn-primary" to="/publish">+ Upload your design</Link>}
    </div>
    {error && <p className="error">{error}</p>}
    <h2 className="section-title">Published designs</h2>
    {profile && profile.patrones.length===0 && <p>No designs published yet.</p>}
    <div className="pattern-grid">{profile?.patrones.map(p=><PatternCard key={p.id} pattern={p} saved={ids.includes(p.id)} onFavorite={toggle}/>)}</div>
  </section>;
}

export function PublishPage() {
  const session = useKnittySession();
  const navigate = useNavigate();
  const [categories,setCategories] = useState<Category[]>([]);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [guideMode,setGuideMode] = useState<'file'|'url'>('file');
  useEffect(()=>{listCategories().then(setCategories).catch(e=>setError(e.message));},[]);
  if (!session) return <section className="content-section"><h1>Upload your design</h1><p>You need an account to publish.</p><Link to="/login" className="btn btn-primary">Log in</Link></section>;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);setError('');
    try {
      const form = new FormData(e.currentTarget);
      if (guideMode==='file') form.delete('guiaEnlace'); else form.delete('guia');
      const item = await publish(form);
      navigate(`/patterns/${item.id}`);
    } catch (err) {setError(err instanceof Error ? err.message : 'Could not publish design.');}
    finally {setBusy(false);}
  }
  return <section className="content-section form-width">
    <div className="page-heading"><p className="kicker">KNITTY / COMMUNITY</p><h1>Upload your design</h1>
      <p>Share your crochet creation with others. All guides are free.</p></div>
    <form className="publish-form" onSubmit={submit}>
      <label>Pattern title<input name="nombre" required maxLength={150} placeholder="My crochet design" /></label>
      <label>Description<textarea name="descripcion" maxLength={3000} rows={4} placeholder="Tell us about your design" /></label>
      <label>Category<select name="categoriaId" required defaultValue=""><option value="" disabled>Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
      <label>Cover image <span className="small-note">JPG, PNG or WebP (up to 5 MB)</span><input type="file" name="imagen" accept="image/png,image/jpeg,image/webp" required /></label>
      <div className="guide-mode" role="group" aria-label="Guide type"><button className={guideMode==='file'?'active':''} type="button" onClick={()=>setGuideMode('file')}>Upload guide</button><button className={guideMode==='url'?'active':''} type="button" onClick={()=>setGuideMode('url')}>Link to guide</button></div>
      {guideMode==='file' ? <label>Step by step guide <span className="small-note">PDF, JPG, PNG or WebP (up to 25 MB)</span><input type="file" name="guia" accept="application/pdf,image/jpeg,image/png,image/webp" required /></label>:
        <label>Guide URL<input type="url" name="guiaEnlace" placeholder="https://..." required /></label>}
      {error && <p role="alert" className="error">{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy?'Publishing…':'Publish free pattern'}</button>
    </form>
  </section>;
}
