import { useLayoutEffect } from 'react';
import { BrowserRouter as Router, Link, Route, Routes, useLocation } from 'react-router-dom';
import CatalogoPatrones from './components/CatalogoPatrones';
import DetallePatronKnitty from './components/DetallePatronKnitty';
import GuardadosKnitty from './components/GuardadosKnitty';
import PerfilPublicoKnitty from './components/PerfilPublicoKnitty';
import PublicarKnitty from './components/PublicarKnitty';
import AccesoKnitty from './components/AccesoKnitty';
import ZonaKnitty from './components/ZonaKnitty';
import LoginChoice from './components/LoginChoice';
import AccountRestore from './components/AccountRestore';
import PasswordResetConfirm from './components/PasswordResetConfirm';
import PasswordChange from './components/PasswordChange';
import ThemeToggle from './components/ThemeToggle';
import CookieConsent from './components/cookies/CookieConsent';
import PrivateRoute from './utils/PrivateRoute';
import Home from './view/Home';
import Header from './view/Header';
import Footer from './view/Footer';
import Help from './view/Help';
import FAQ from './view/FAQ';
import About from './view/About';
import Contact from './view/Contact';
import AccessibilityStatement from './view/policies/AccessibilityStatement';
import CookiePolicy from './view/policies/CookiePolicy';
import PrivacyPolicy from './view/policies/PrivacyPolicy';
import TermsOfService from './view/policies/TermsOfService';
import '../styles/CookieConsent.css';
import './App.css';
import '../styles/Policy.css';

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.substring(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, search, hash]);
  return null;
}

export default function App() {
  return <Router>
    <ScrollToTop />
    <div className="layout">
      <a className="skip-to-content" href="#main-content">Skip to main content</a>
      <Header />
      <main className="layout-main" id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<CatalogoPatrones />} />
          <Route path="/patterns/:id" element={<DetallePatronKnitty />} />
          <Route path="/wishlist" element={<GuardadosKnitty />} />
          <Route path="/profiles/:id" element={<PerfilPublicoKnitty />} />
          <Route path="/publish" element={<PublicarKnitty />} />
          <Route path="/login-choice" element={<LoginChoice />} />
          <Route path="/login" element={<AccesoKnitty modo="login" />} />
          <Route path="/authorization" element={<AccesoKnitty modo="login" />} />
          <Route path="/register" element={<AccesoKnitty modo="registro" />} />
          <Route path="/dashboard" element={<ZonaKnitty />} />
          <Route path="/zona-usuario" element={<ZonaKnitty />} />
          <Route path="/account/change-password" element={<PrivateRoute><PasswordChange /></PrivateRoute>} />
          <Route path="/account/restore/:uidb64/:token" element={<AccountRestore />} />
          <Route path="/reset-password/:uidb64/:token" element={<PasswordResetConfirm />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/help" element={<Help />} />
          <Route path="/policies/terms-of-service" element={<TermsOfService />} />
          <Route path="/policies/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/policies/cookie-policy" element={<CookiePolicy />} />
          <Route path="/policies/accessibility-statement" element={<AccessibilityStatement />} />
          <Route path="*" element={<section className="knitty-catalogo"><h1>Page not found</h1><p>That page does not exist.</p><Link to="/">Back to home</Link></section>} />
        </Routes>
      </main>
      <Footer />
      <CookieConsent />
      <ThemeToggle />
    </div>
  </Router>;
}
