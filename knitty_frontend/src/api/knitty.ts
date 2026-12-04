import { obtenerSesion } from '../services/authKnitty';

export const API = String(import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/+$/, '');
export const mediaUrl = (url?: string | null) => url?.startsWith('http') ? url : url ? `${new URL(API).origin}${url}` : '';

export type Pattern = {
  id: number; nombre: string; descripcion: string | null; imagenUrl: string | null;
  guiaUrl: string | null; categoria: string; idCategoria: number;
  autorId: number; autor: string; disponible: boolean;
};
export type Category = { id: number; nombre: string; descripcion?: string };
export type Profile = { id: number; nickname: string; bio: string | null; patrones: Pattern[] };

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = obtenerSesion()?.token;
  let response: Response;
  try {
    response = await fetch(API + path, {
      ...init,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
  } catch { throw new Error('Cannot connect to KNITTY. Start the backend and try again.'); }
  if (!response.ok) {
    if (response.status === 401) throw new Error('Please log in to continue.');
    const reason = await response.text().catch(() => '');
    throw new Error(`Request failed (${response.status}). ${reason.slice(0, 100)}`);
  }
  return response.status === 204 ? undefined as T : await response.json() as T;
}
export const listPatterns = () => request<Pattern[]>('/patrones');
export const listCategories = () => request<Category[]>('/categorias');
export const getPattern = (id: number) => request<Pattern>(`/patrones/${id}`);
export const getFavorites = () => request<Pattern[]>('/community/favorites');
export const addFavorite = (id: number) => request<void>(`/community/favorites/${id}`, { method: 'PUT' });
export const removeFavorite = (id: number) => request<void>(`/community/favorites/${id}`, { method: 'DELETE' });
export const getProfile = (id: number) => request<Profile>(`/community/profiles/${id}`);
export const publish = (form: FormData) => request<Pattern>('/community/patterns', { method: 'POST', body: form });

/** Removes one of the signed-in user's own published patterns from the community. */
export const deletePattern = (id: number) => request<void>(`/community/patterns/${id}`, { method: 'DELETE' });
