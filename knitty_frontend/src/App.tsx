import { Elements } from "@stripe/react-stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import { useEffect, useLayoutEffect, useState } from "react";
import {
	Link,
	Route,
	BrowserRouter as Router,
	Routes,
	useLocation,
} from "react-router-dom";
import AccountRestore from "./components/AccountRestore";
import CatalogoPatrones from "./components/CatalogoPatrones";
import AccesoKnitty from "./components/AccesoKnitty";
import CookieConsent from "./components/cookies/CookieConsent";
import LoginChoice from "./components/LoginChoice";
import PasswordChange from "./components/PasswordChange";
import PasswordResetConfirm from "./components/PasswordResetConfirm";
import ZonaKnitty from "./components/ZonaKnitty";
import ThemeToggle from "./components/ThemeToggle";
import PrivateRoute from "./utils/PrivateRoute";
import { initMarketingPixels } from "./utils/pixelLoader";
import About from "./view/About";
import Cart from "./view/Cart";
import Contact from "./view/Contact";
import Dashboard from "./view/Dashboard";
import FAQ from "./view/FAQ";
import Footer from "./view/Footer";
import Header from "./view/Header";
import Help from "./view/Help";
import Home from "./view/Home";
import NewsletterUnsubscribe from "./view/NewsletterUnsubscribe";
import Order from "./view/Order";
import OrderHistory from "./view/OrderHistory";
import OrderSuccess from "./view/OrderSuccess";
import ProductCatalog from "./view/ProductCatalog";
import ProductDetail from "./view/ProductDetails";
import AccessibilityStatement from "./view/policies/AccessibilityStatement";
import CookiePolicy from "./view/policies/CookiePolicy";
import PrivacyPolicy from "./view/policies/PrivacyPolicy";
import ReturnPolicy from "./view/policies/ReturnPolicy";
import ShippingPolicy from "./view/policies/ShippingPolicy";
import TermsOfService from "./view/policies/TermsOfService";
import SizeGuide from "./view/SizeGuide";
import WishList from "./view/WishList";

import "../styles/CookieConsent.css";
import "./App.css";
import "../styles/Policy.css";

function ScrollToTop() {
	const { pathname, search, hash } = useLocation();

	useLayoutEffect(() => {
		if (hash) {
			const el = document.getElementById(hash.slice(1));
			if (el) el.scrollIntoView();
			return;
		}

		window.scrollTo(0, 0);
	}, [pathname, search, hash]);

	return null;
}

function OrderRouteWithStripe() {
	const [stripePromise, setStripePromise] =
		useState<Promise<Stripe | null> | null>(null);

	useEffect(() => {
		let mounted = true;

		(async () => {
			const mod = await import("./features/payments/stripe");

			if (!mounted) return;

			setStripePromise(mod.getStripePromise());
		})();

		return () => {
			mounted = false;
		};
	}, []);

	if (!stripePromise) {
		return <div style={{ padding: 24 }}>Loading checkout…</div>;
	}

	return (
		<Elements stripe={stripePromise}>
			<Order />
		</Elements>
	);
}

export default function App() {

	useEffect(() => {
		initMarketingPixels();
	}, []);

	return (
		<Router>
			<ScrollToTop />

			<div className="layout">
				<a className="skip-to-content" href="#main-content">Skip to main content</a>
				<Header />

				<main className="layout-main" id="main-content" tabIndex={-1}>
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/help" element={<Help />} />

						<Route
							path="/policies/terms-of-service"
							element={<TermsOfService />}
						/>
						<Route
							path="/policies/privacy-policy"
							element={<PrivacyPolicy />}
						/>
						<Route path="/policies/return-policy" element={<ReturnPolicy />} />
						<Route
							path="/policies/shipping-policy"
							element={<ShippingPolicy />}
						/>
						<Route
							path="/policies/accessibility-statement"
							element={<AccessibilityStatement />}
						/>
						<Route path="/policies/cookie-policy" element={<CookiePolicy />} />

						<Route path="/size-guide" element={<SizeGuide />} />
						<Route path="/faq" element={<FAQ />} />
						<Route path="/contact" element={<Contact />} />
						<Route path="/about" element={<About />} />

						<Route path="/catalog" element={<CatalogoPatrones />} />
						<Route path="/catalog-legacy" element={<ProductCatalog />} />
						<Route path="/product/:id" element={<ProductDetail />} />
						<Route path="/cart" element={<Cart />} />

						<Route
							path="/newsletter/unsubscribe/:token"
							element={<NewsletterUnsubscribe />}
						/>

						<Route
							path="/account/restore/:uidb64/:token"
							element={<AccountRestore />}
						/>

						<Route path="/login-choice" element={<LoginChoice />} />
						<Route path="/login" element={<AccesoKnitty modo="login" />} />
						<Route path="/authorization" element={<AccesoKnitty modo="login" />} />
						<Route path="/register" element={<AccesoKnitty modo="registro" />} />
						<Route path="/zona-usuario" element={<ZonaKnitty />} />
						<Route path="*" element={<section style={{ padding: '4rem 2rem', textAlign: 'center' }}><h1>Página no encontrada (404)</h1><p>La dirección que buscas no existe.</p><Link to="/">Volver al inicio</Link></section>} />
						<Route
							path="/reset-password/:uidb64/:token"
							element={<PasswordResetConfirm />}
						/>

						<Route
							path="/dashboard"
							element={<ZonaKnitty />}
						/>
						<Route path="/dashboard-legacy" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

						<Route
							path="/account/change-password"
							element={
								<PrivateRoute>
									<PasswordChange />
								</PrivateRoute>
							}
						/>
						<Route
							path="/orders"
							element={
								<PrivateRoute>
									<OrderHistory />
								</PrivateRoute>
							}
						/>
						<Route path="/order/success" element={<OrderSuccess />} />
						<Route
							path="/order"
							element={
								<PrivateRoute>
									<OrderRouteWithStripe />
								</PrivateRoute>
							}
						/>

						<Route
							path="/wishlist"
							element={
								<PrivateRoute>
									<WishList />
								</PrivateRoute>
							}
						/>
					</Routes>
				</main>

				<Footer />
				<CookieConsent />
				<ThemeToggle />
			</div>
		</Router>
	);
}
