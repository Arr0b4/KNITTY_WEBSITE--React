import { Link } from 'react-router-dom';
import { mediaUrl, type Pattern } from '../api/knitty';
import { getPatternDisplayName } from '../utils/patternPresentation';

type PatternCardProps = {
  pattern: Pattern;
  showDescription?: boolean;
  showAuthor?: boolean;
  showFreeLabel?: boolean;
};

/** A single catalog card shared by the catalog, profiles and saved patterns. */
export default function PatternCard({
  pattern,
  showDescription = false,
  showAuthor = false,
  showFreeLabel = false,
}: PatternCardProps) {
  const title = getPatternDisplayName(pattern);

  return (
    <article className="knitty-patron">
      <Link to={`/patterns/${pattern.id}`} className="knitty-patron__image-link" aria-label={`View ${title}`}>
        {pattern.imagenUrl
          ? <img className="knitty-patron__imagen" src={mediaUrl(pattern.imagenUrl)} alt={title} loading="lazy" />
          : <div className="knitty-placeholder" aria-hidden="true" />}
      </Link>
      <div className="knitty-patron-body">
        <h2><Link className="knitty-patron__title" to={`/patterns/${pattern.id}`}>{title}</Link></h2>
        {showDescription && pattern.descripcion && <p>{pattern.descripcion}</p>}
        {showAuthor && <p className="knitty-patron__nivel"><Link to={`/profiles/${pattern.autorId}`}>by {pattern.autor}</Link></p>}
        {showFreeLabel && <strong>FREE PATTERN</strong>}
      </div>
    </article>
  );
}
