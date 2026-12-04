import { Link } from 'react-router-dom';
import '../../styles/Help.css';
export default function Help() {
 return <section className="help" aria-labelledby="help__title"><div className="help__wrap">
  <header className="help__header"><h1 className="help__title" id="help__title">HELP</h1><p className="help__intro">Find free crochet patterns, save your favorites and share designs with the KNITTY community.</p></header>
  <nav className="help__nav" aria-label="Help sections"><a className="help__navLink" href="#patterns">Patterns</a><a className="help__navLink" href="#saved">Saved designs</a><a className="help__navLink" href="#publish">Publishing</a></nav>
  <div className="help__line"/>
  <section id="patterns" className="help__section"><h2 className="help__h2">Patterns</h2><p className="help__text">Browse Clothes, Complements, Home and Plushies. Open a design and select STEP BY STEP GUIDE. All designs are free.</p><div className="help__actions"><Link className="help__btn" to="/catalog">Explore patterns</Link></div></section>
  <div className="help__line"/>
  <section id="saved" className="help__section"><h2 className="help__h2">Saved designs</h2><p className="help__text">Click the heart on any pattern to save it to your account. Click it again to remove it.</p><div className="help__actions"><Link className="help__btn" to="/wishlist">My saved patterns</Link></div></section>
  <div className="help__line"/>
  <section id="publish" className="help__section"><h2 className="help__h2">Share a pattern</h2><p className="help__text">Sign in to add a cover image and a step-by-step PDF, image or external guide link. Others can view your public profile.</p><div className="help__actions"><Link className="help__btn" to="/publish">Share a pattern</Link></div></section>
 </div></section>;
}
