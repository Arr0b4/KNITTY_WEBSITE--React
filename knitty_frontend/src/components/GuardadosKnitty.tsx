import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFavorites, type Pattern } from '../api/knitty';
import PatternCard from './PatternCard';
import '../../styles/CatalogoPatrones.css';

export default function GuardadosKnitty() {
  const [favorites, setFavorites] = useState<Pattern[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getFavorites().then(setFavorites).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : 'Could not load favorites');
    });
  }, []);

  return (
    <section className="knitty-catalogo">
      <div className="knitty-catalogo__encabezado">
        <div><p className="knitty-catalogo__etiqueta">KNITTY / MY ACCOUNT</p><h1>Saved patterns</h1></div>
      </div>
      {error && <p role="alert">{error} <Link to="/login">Log in</Link></p>}
      {!error && favorites.length === 0 && <p>No saved patterns yet. <Link to="/catalog">Explore patterns</Link>.</p>}
      <div className="knitty-grid">
        {favorites.map((pattern) => <PatternCard key={pattern.id} pattern={pattern} showAuthor />)}
      </div>
    </section>
  );
}
