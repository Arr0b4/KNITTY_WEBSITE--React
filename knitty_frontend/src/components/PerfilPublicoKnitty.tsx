import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProfile, type Profile } from '../api/knitty';
import PatternCard from './PatternCard';
import '../../styles/CatalogoPatrones.css';

export default function PerfilPublicoKnitty() {
  const { id } = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getProfile(Number(id)).then(setProfile).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : 'Could not load profile');
    });
  }, [id]);

  if (error) return <section className="knitty-catalogo" role="alert">{error}</section>;
  if (!profile) return <section className="knitty-catalogo" role="status">Loading profile…</section>;

  return (
    <section className="knitty-catalogo">
      <div className="knitty-catalogo__encabezado">
        <div>
          <p className="knitty-catalogo__etiqueta">KNITTY / COMMUNITY</p>
          <h1>{profile.nickname}</h1>
          <p>{profile.bio}</p>
        </div>
      </div>
      <p className="knitty-catalogo__estado">{profile.patrones.length} shared patterns</p>
      <div className="knitty-grid">
        {profile.patrones.map((pattern) => <PatternCard key={pattern.id} pattern={pattern} showFreeLabel />)}
      </div>
    </section>
  );
}
