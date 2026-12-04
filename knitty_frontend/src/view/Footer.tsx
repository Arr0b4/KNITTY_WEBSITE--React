import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/Footer.css";

import customerSupportIcon from "../assets/icons/footer/customer_support.png";
import fastDeliveryIcon from "../assets/icons/footer/fast_delivery.png";
import securePaymentIcon from "../assets/icons/footer/secure_payment.png";
import pinterestIcon from "../assets/icons/footer/social_media/pinterest_icon.png";
import tiktokIcon from "../assets/icons/footer/social_media/tiktok_icon.png";
import youtubeIcon from "../assets/icons/footer/social_media/youtube_icon.png";
import worldwideDeliveryIcon from "../assets/icons/footer/worldwide_delivery.png";
import { isValidEmail, subscribeNewsletter } from "../utils/newsletter";

type NewsletterStatus = "idle" | "success" | "error";

export default function Footer() {
	const [email, setEmail] = useState("");
	const [msg, setMsg] = useState<string | null>(null);
	const [status, setStatus] = useState<NewsletterStatus>("idle");
	const [busy, setBusy] = useState(false);

	const isInvalid = useMemo(
		() => status === "error" && Boolean(msg),
		[status, msg],
	);

	
	const hintId = "footer-newsletter-hint";
	const msgId = "footer-newsletter-msg";

	const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		setMsg(null);
		setStatus("idle");

		const clean = email.trim();

		if (!isValidEmail(clean)) {
			setStatus("error");
			setMsg("Please enter a valid email address.");
			return;
		}

		setBusy(true);
		try {
			await subscribeNewsletter(clean, "footer");
			setEmail("");
			setStatus("success");
			setMsg("Subscribed. Welcome to Knitty.");
		} catch (err: unknown) {
			const text =
				err instanceof Error
					? err.message
					: "Subscription failed. Please try again.";
			setStatus("error");
			setMsg(text);
		} finally {
			setBusy(false);
		}
	};

	return (
		<footer className="footer" role="contentinfo">
			{}
			<section className="footer__top" aria-label="Store highlights">
				<div className="footer__top-item">
					<img
						className="footer__top-icon"
						src={worldwideDeliveryIcon}
						alt=""
						aria-hidden="true"
					/>
					<div className="footer__top-title"> MADE FOR MAKERS </div>
					<div className="footer__top-text">
						Free crochet designs shared with the community.
					</div>
				</div>

				<div className="footer__top-item">
					<img
						className="footer__top-icon"
						src={fastDeliveryIcon}
						alt=""
						aria-hidden="true"
					/>
					<div className="footer__top-title">FREE CROCHET PATTERNS</div>
					<div className="footer__top-text">
						EXPLORE AND SAVE YOUR FAVORITE FREE CROCHET PATTERNS.
					</div>
				</div>

				<div className="footer__top-item">
					<img
						className="footer__top-icon"
						src={customerSupportIcon}
						alt=""
						aria-hidden="true"
					/>
					<div className="footer__top-title">CUSTOMER SERVICE</div>
					<div className="footer__top-text">
						We respond within 24 hours. Usually much faster!
					</div>
				</div>

				<div className="footer__top-item">
					<img
						className="footer__top-icon"
						src={securePaymentIcon}
						alt=""
						aria-hidden="true"
					/>
					<div className="footer__top-title">CREATIVE COMMUNITY</div>
					<div className="footer__top-text">
						Share your patterns and discover other makers.
					</div>
				</div>
			</section>

			{}
			<div className="footer__main">
				<section className="footer__brand" aria-label="About Knitty">
					<div className="footer__brand-kicker">ABOUT KNITTY</div>
					<h3 className="footer__brand-title">
						made with love.
						<br />
						DESIGNED FOR 
						<br />
						CROCHET LOVERS
					</h3>
				</section>

				<nav className="footer__cols" aria-label="Footer navigation">
					<div className="footer__col">
						<ul className="footer__list">
							<li className="footer__list-item">
								<Link to="/about" className="footer__link">
									ABOUT US
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/faq" className="footer__link">
									FAQ
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/contact" className="footer__link">
									CONTACT
								</Link>
							</li>
						</ul>
					</div>

					<div className="footer__col">
						<ul className="footer__list">
							<li className="footer__list-item">
								<Link to="/catalog?category=home" className="footer__link">
									HOME
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/catalog?category=plushies" className="footer__link">
									PLUSHIES
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/catalog?category=clothes" className="footer__link">
									CLOTHES
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/catalog?category=complements" className="footer__link">
									COMPLEMENTS
								</Link>
							</li>
						</ul>
					</div>

					<div className="footer__col">
						<ul className="footer__list">
							<li className="footer__list-item">
								<Link to="/login-choice" className="footer__link">
									LOGIN
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/register" className="footer__link">
									REGISTER
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/policies/privacy-policy" className="footer__link">
									PRIVACY POLICY
								</Link>
							</li>
							<li className="footer__list-item">
								<Link to="/policies/cookie-policy" className="footer__link">
									COOKIE POLICY
								</Link>
							</li>
						</ul>
					</div>
				</nav>

				<section className="footer__newsletter" aria-label="Newsletter signup">
					<div className="footer__newsletter-title">
						SIGN UP FOR NEW PATTERNS AND COMMUNITY UPDATES.
					</div>

					<form
						className="footer__newsletter-form"
						onSubmit={onSubmit}
						noValidate
					>
						<label className="srOnly" htmlFor="footer-email">
							Email
						</label>

						<input
							id="footer-email"
							className="footer__input"
							type="email"
							placeholder="E-MAIL"
							autoComplete="email"
							inputMode="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							aria-describedby={msg ? `${hintId} ${msgId}` : hintId}
							aria-invalid={isInvalid ? true : undefined}
							required
							disabled={busy}
						/>

						<button
							className="footer__button"
							type="submit"
							disabled={busy}
							aria-busy={busy}
						>
							{busy ? "..." : "SUBSCRIBE"}
						</button>
					</form>

					<p id={hintId} className="srOnly">
						Enter your email address to subscribe to the newsletter.
					</p>

					{msg ? (
						<p
							id={msgId}
							className={`footer__legal ${status === "error" ? "footer__legal--error" : "footer__legal--success"}`}
							role={status === "error" ? "alert" : "status"}
							aria-live={status === "error" ? "assertive" : "polite"}
						>
							{msg}
						</p>
					) : null}

					<p className="footer__legal">
						BY SIGNING UP TO OUR NEWSLETTER, YOU AGREE WITH OUR {" "}
						<Link className="footer__link-inline" to="/policies/privacy-policy">
							PRIVACY POLICY
						</Link>
						.
					</p>
				</section>
			</div>

			{/* ------------------------------------------------------------------
         Bottom: copyright + social links
         ------------------------------------------------------------------ */}
			<div className="footer__bottom">
				<div className="footer__copy">
					© {new Date().getFullYear()} — KNITTY
				</div>

				<nav className="footer__social" aria-label="Social links">

					<a
						className="footer__social-link"
						href="https://..."
						target="_blank"
						rel="noreferrer"
					>
						<span className="srOnly">Pinterest (opens in a new tab)</span>
						<img
							className="footer__social-icon"
							src={pinterestIcon}
							alt=""
							aria-hidden="true"
						/>
					</a>

					<a
						className="footer__social-link"
						href="https://..."
						target="_blank"
						rel="noreferrer"
					>
						<span className="srOnly">YouTube (opens in a new tab)</span>
						<img
							className="footer__social-icon"
							src={youtubeIcon}
							alt=""
							aria-hidden="true"
						/>
					</a>

					<a
						className="footer__social-link"
						href="https://..."
						target="_blank"
						rel="noreferrer"
					>
						<span className="srOnly">TikTok (opens in a new tab)</span>
						<img
							className="footer__social-icon"
							src={tiktokIcon}
							alt=""
							aria-hidden="true"
						/>
					</a>
				</nav>
			</div>
		</footer>
	);
}
