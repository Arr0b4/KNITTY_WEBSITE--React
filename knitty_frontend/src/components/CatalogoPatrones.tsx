import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listCategories, listPatterns, type Category, type Pattern } from '../api/knitty';
import '../../styles/CatalogoPatrones.css';
import { getPatternDisplayName } from '../utils/patternPresentation';
import PatternCard from './PatternCard';

const MAX_SEARCH_LENGTH = 80;

function actualizarParametro(
  currentParameters: URLSearchParams,
  parameterName: string,
  parameterValue: string,
): URLSearchParams {
  const nextParameters = new URLSearchParams(currentParameters);
  if (parameterValue) nextParameters.set(parameterName, parameterValue);
  else nextParameters.delete(parameterName);
  return nextParameters;
}

export default function CatalogoPatrones() {
  const [patrones, setPatrones] = useState<Pattern[]>([]);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorConexion, setErrorConexion] = useState('');
  const [errorBusqueda, setErrorBusqueda] = useState('');
  const [intentos, setIntentos] = useState(0);
  const [parametros, setParametros] = useSearchParams();

  const categoriaSeleccionada = parametros.get('category')?.trim().toLowerCase() ?? '';
  const busquedaAplicada = parametros.get('search')?.trim() ?? '';
  const [textoBusqueda, setTextoBusqueda] = useState(busquedaAplicada);

  useEffect(() => setTextoBusqueda(busquedaAplicada), [busquedaAplicada]);

  useEffect(() => {
    const controladorPeticion = new AbortController();
    setCargando(true);
    setErrorConexion('');

    Promise.all([
      listPatterns(),
      listCategories(),
    ])
      .then(([patronesDisponibles, categoriasDisponibles]) => {
        setPatrones(patronesDisponibles);
        setCategorias(categoriasDisponibles);
      })
      .catch((errorRecibido: unknown) => {
        if (!controladorPeticion.signal.aborted) {
          setErrorConexion(errorRecibido instanceof Error ? errorRecibido.message : 'No se ha podido conectar.');
        }
      })
      .finally(() => {
        if (!controladorPeticion.signal.aborted) setCargando(false);
      });

    return () => controladorPeticion.abort();
  }, [intentos]);

  const categoriaActual = categorias.find(
    (categoriaDisponible) => categoriaDisponible.nombre.toLowerCase() === categoriaSeleccionada,
  );

  const patronesVisibles = useMemo(() => {
    const textoNormalizado = busquedaAplicada.toLocaleLowerCase();
    return patrones.filter((patronDisponible) => {
      if (!patronDisponible.disponible) return false;
      if (categoriaSeleccionada && patronDisponible.idCategoria !== categoriaActual?.id) return false;
      const informacionPatron = `${getPatternDisplayName(patronDisponible)} ${patronDisponible.nombre} ${patronDisponible.descripcion ?? ''}`.toLocaleLowerCase();
      return !textoNormalizado || informacionPatron.includes(textoNormalizado);
    });
  }, [patrones, busquedaAplicada, categoriaActual?.id, categoriaSeleccionada]);

  function aplicarBusqueda(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const textoIntroducido = textoBusqueda.trim();
    if (textoIntroducido.length > 0 && textoIntroducido.length < 2) {
      setErrorBusqueda('Escribe al menos 2 caracteres o deja la búsqueda vacía para ver todos los patrones.');
      return;
    }
    if (textoIntroducido.length > MAX_SEARCH_LENGTH) {
      setErrorBusqueda(`La búsqueda no puede superar los ${MAX_SEARCH_LENGTH} caracteres.`);
      return;
    }
    setErrorBusqueda('');
    setParametros((parametrosActuales) => actualizarParametro(parametrosActuales, 'search', textoIntroducido));
  }

  function eliminarFiltro(nombreParametro: 'category' | 'search'): void {
    setErrorBusqueda('');
    setParametros((parametrosActuales) => actualizarParametro(parametrosActuales, nombreParametro, ''));
  }

  return (
    <section className="knitty-catalogo" aria-label="Catálogo de patrones de crochet">
      <div className="knitty-catalogo__encabezado">
        <div>
          <p className="knitty-catalogo__etiqueta">KNITTY / PATTERNS</p>
          <h1>{categoriaActual?.nombre ?? (categoriaSeleccionada || 'All patterns')}</h1>
        </div>
      </div>

      <form className="knitty-buscar" role="search" onSubmit={aplicarBusqueda} noValidate>
        <label className="srOnly" htmlFor="knitty-search-patterns">Buscar patrones de crochet</label>
        <input
          id="knitty-search-patterns"
          type="search"
          placeholder="Search patterns..."
          value={textoBusqueda}
          maxLength={MAX_SEARCH_LENGTH + 1}
          aria-invalid={Boolean(errorBusqueda)}
          aria-describedby={errorBusqueda ? 'knitty-search-error' : undefined}
          onChange={(evento) => {
            setTextoBusqueda(evento.target.value);
            if (errorBusqueda) setErrorBusqueda('');
          }}
        />
        <button type="submit">SEARCH</button>
      </form>
      {errorBusqueda && <p id="knitty-search-error" className="knitty-catalogo__error" role="alert">{errorBusqueda}</p>}

      {(categoriaSeleccionada || busquedaAplicada) && (
        <div className="knitty-catalogo__filtros" aria-label="Filtros aplicados">
          <span>Active filters</span>
          {categoriaSeleccionada && (
            <button type="button" onClick={() => eliminarFiltro('category')} aria-label={`Quitar filtro ${categoriaActual?.nombre ?? categoriaSeleccionada}`}>
              {categoriaActual?.nombre ?? categoriaSeleccionada} <span aria-hidden="true">×</span>
            </button>
          )}
          {busquedaAplicada && (
            <button type="button" onClick={() => eliminarFiltro('search')} aria-label={`Quitar búsqueda ${busquedaAplicada}`}>
              “{busquedaAplicada}” <span aria-hidden="true">×</span>
            </button>
          )}
          <button type="button" className="knitty-catalogo__limpiar" onClick={() => { setParametros(new URLSearchParams()); setTextoBusqueda(''); setErrorBusqueda(''); }}>
            Clear all
          </button>
        </div>
      )}

      <div role="status" aria-live="polite" aria-atomic="true" className="knitty-catalogo__estado">
        {cargando ? 'Loading patterns…' : errorConexion ? 'There was a problem loading the catalog.' : `${patronesVisibles.length} ${patronesVisibles.length === 1 ? 'pattern' : 'patterns'} found`}
      </div>
      {errorConexion && (
        <div className="knitty-catalogo__aviso" role="alert">
          <p>Could not load the catalog. Check your connection or try again. {errorConexion}</p>
          <button type="button" onClick={() => setIntentos((intentosPrevios) => intentosPrevios + 1)}>Try again</button>
        </div>
      )}
      {!cargando && !errorConexion && patronesVisibles.length === 0 && (
        <p className="knitty-catalogo__vacio">No matching patterns. Try another search or remove a filter.</p>
      )}
      {!cargando && !errorConexion && (
        <div className="knitty-grid">
          {patronesVisibles.map((pattern) => (
            <PatternCard key={pattern.id} pattern={pattern} showDescription showAuthor showFreeLabel />
          ))}
        </div>
      )}
    </section>
  );
}
