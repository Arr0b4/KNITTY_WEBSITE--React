import {useEffect,useState,type FormEvent} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {listCategories,publish,type Category} from '../api/knitty';
import {obtenerSesion} from '../services/authKnitty';
import '../../styles/ComunidadKnitty.css';
export default function PublicarKnitty(){
 const navigate=useNavigate();const [categories,setCategories]=useState<Category[]>([]);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{listCategories().then(cs=>setCategories(cs.filter(c=>['Clothes','Complements','Home','Plushies'].includes(c.nombre)))).catch(e=>setError(e.message));},[]);
 async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();if(busy)return;setBusy(true);setError('');try{
 const form=new FormData(e.currentTarget);const file=form.get('guia');const url=String(form.get('guiaEnlace')||'').trim();
 if(!(file instanceof File && file.size>0) && !url)throw new Error('Add a guide file or a link.');
 if(file instanceof File && file.size>0 && url)throw new Error('Use a guide file OR a link, not both.');
 if(file instanceof File && !file.size)form.delete('guia');
 const created=await publish(form);navigate(`/patterns/${created.id}`);
 }catch(err){setError(err instanceof Error?err.message:'Could not publish');}finally{setBusy(false);}}
 if(!obtenerSesion())return <section className="knitty-catalogo"><h1>Share a pattern</h1><p><Link to="/login">Log in</Link> to publish your designs.</p></section>;
 return <section className="knitty-catalogo knitty-publish"><div className="knitty-catalogo__encabezado"><div><p className="knitty-catalogo__etiqueta">KNITTY / MY ACCOUNT</p><h1>Share your pattern</h1></div></div>
 <form className="knitty-publish__form" onSubmit={send}>
 <label>Pattern name<input type="text" name="nombre" maxLength={150} required placeholder="Your crochet pattern"/></label>
 <label>Description<textarea name="descripcion" maxLength={3000} rows={4} placeholder="Tell the community about your design"/></label>
 <label>Category<select name="categoriaId" required defaultValue=""><option value="" disabled>Choose a category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
 <label>Cover image (JPG, PNG or WebP)<input type="file" name="imagen" accept="image/jpeg,image/png,image/webp" required/></label>
 <label>Step by step guide (PDF, JPG, PNG or WebP)<input type="file" name="guia" accept="application/pdf,image/jpeg,image/png,image/webp"/></label>
 <p className="knitty-catalogo__etiqueta">OR ADD AN EXTERNAL GUIDE</p>
 <label>Guide link<input name="guiaEnlace" type="url" placeholder="https://..."/></label>
 {error&&<p role="alert">{error}</p>}
 <button className="knitty-action knitty-action--primary" type="submit" disabled={busy}>{busy?'PUBLISHING…':'PUBLISH PATTERN'}</button>
 </form></section>;
}
