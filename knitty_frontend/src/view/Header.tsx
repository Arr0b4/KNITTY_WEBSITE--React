import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../utils/hooks";
import useKnittySession from "../hooks/useKnittySession";
import { cerrarSesion } from "../services/authKnitty";

import "../../styles/Header.css";

import { obtenerPatrones } from "../services/catalogoService";
import searchIconBlack from "../assets/icons/search-icon-black.png";
import searchIconWhite from "../assets/icons/search-icon-white.png";
import { clearServerCart } from "../store/serverCartSlice";
import { setCount } from "../store/wishListSlice";
import {
	clearCart as clearGuestCart,
	selectGuestCartCount,
} from "../utils/cartSlice";

type SearchProduct = {
	id: number;
	name: string;
	price?: string | number;
	images?: Array<{ image: string }>;
	in_stock?: boolean;
};

const Header: React.FC = () => {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const location = useLocation();

	const [hovered, setHovered] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isCompact, setIsCompact] = useState(() => window.innerWidth <= 768);
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

	const userMenuWrapRef = useRef<HTMLDivElement | null>(null);
	const sidebarRef = useRef<HTMLElement | null>(null);
	const sidebarBackdropRef = useRef<HTMLDivElement | null>(null);

	const [query, setQuery] = useState("");
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [isSearchLoading, setIsSearchLoading] = useState(false);
	const [searchError, setSearchError] = useState<string | null>(null);
	const [results, setResults] = useState<SearchProduct[]>([]);
	const searchWrapRef = useRef<HTMLDivElement | null>(null);

	const sesionKnitty = useKnittySession();
	const usuarioKnitty = sesionKnitty?.usuario ?? null;
	const isAuthed = Boolean(usuarioKnitty);

	const serverCart = useAppSelector((s) => s.serverCart.cart);
	const serverItems = serverCart?.items ?? [];
	const serverCount = serverItems.reduce((sum, it) => sum + it.quantity, 0);
	const guestCount = useAppSelector(selectGuestCartCount);
	const cartCount = isAuthed ? serverCount : guestCount;

	const [theme, setTheme] = useState<string>(() => {
		if (typeof document !== "undefined") {
			return (
				document.documentElement.getAttribute("data-theme") ||
				localStorage.getItem("knitty_theme") ||
				"light"
			);
		}
		return "light";
	});

	useEffect(() => {
		const handleThemeChange = (e: Event) => {
			const customEvent = e as CustomEvent<string>;
			setTheme(
				customEvent.detail ||
					document.documentElement.getAttribute("data-theme") ||
					"light",
			);
		};
		window.addEventListener("knitty:themeChanged", handleThemeChange);
		return () =>
			window.removeEventListener("knitty:themeChanged", handleThemeChange);
	}, []);

	const isDarkText = location.pathname !== "/" && theme !== "dark";
	const searchIcon = isDarkText ? searchIconBlack : searchIconWhite;

	const menuId = "user-dropdown-menu";
	const sidebarId = "category-menu";
	const searchListId = "header-search-suggestions";

	useEffect(() => {
		const handleResize = () => {
			setIsCompact(window.innerWidth <= 768);
		};

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	useEffect(() => {
		const onClickOutside = (e: MouseEvent) => {
			if (!isUserMenuOpen) return;

			const target = e.target as Node;

			if (
				userMenuWrapRef.current &&
				!userMenuWrapRef.current.contains(target)
			) {
				setIsUserMenuOpen(false);
			}
		};

		document.addEventListener("mousedown", onClickOutside);
		return () => document.removeEventListener("mousedown", onClickOutside);
	}, [isUserMenuOpen]);

	useEffect(() => {
		const onClickOutside = (e: MouseEvent) => {
			if (!isSearchOpen) return;

			const target = e.target as Node;

			if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
				setIsSearchOpen(false);
			}
		};

		document.addEventListener("mousedown", onClickOutside);
		return () => document.removeEventListener("mousedown", onClickOutside);
	}, [isSearchOpen]);

	useEffect(() => {
		setIsUserMenuOpen(false);
		setIsSearchOpen(false);
		setIsMenuOpen(false);
		setHovered(false);
	}, [location.pathname]);

	useEffect(() => {
		if (!isMenuOpen) return;

		window.setTimeout(() => sidebarRef.current?.focus(), 0);

		const onBackdropClick = (e: MouseEvent) => {
			if (e.target === sidebarBackdropRef.current) setIsMenuOpen(false);
		};
		sidebarBackdropRef.current?.addEventListener("click", onBackdropClick);

		return () => {
			sidebarBackdropRef.current?.removeEventListener("click", onBackdropClick);
		};
	}, [isMenuOpen]);

	const searchQuery = query.trim();

	useEffect(() => {
		if (searchQuery.length < 2) {
			setResults([]);
			setSearchError(null);
			setIsSearchLoading(false);
			return;
		}

		const requestController = new AbortController();
		setIsSearchLoading(true);
		setSearchError(null);
		const searchTimer = window.setTimeout(async () => {
			try {
				const availablePatterns = await obtenerPatrones(requestController.signal);
				if (requestController.signal.aborted) return;
				const matchingPatterns = availablePatterns
					.filter((pattern) => pattern.disponible &&
						`${pattern.nombre} ${pattern.descripcion ?? ''}`.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()))
					.slice(0, 6)
					.map((pattern) => ({ id: pattern.id, name: pattern.nombre, in_stock: pattern.disponible }));
				setResults(matchingPatterns);
				setIsSearchOpen(true);
			} catch {
				if (!requestController.signal.aborted) {
					setResults([]);
					setSearchError("Search is temporarily unavailable. Try the catalog again.");
					setIsSearchOpen(true);
				}
			} finally {
				if (!requestController.signal.aborted) setIsSearchLoading(false);
			}
		}, 250);

		return () => {
			window.clearTimeout(searchTimer);
			requestController.abort();
		};
	}, [searchQuery]);

	const toggleMenu = () => setIsMenuOpen((prev) => !prev);
	const closeMenu = () => setIsMenuOpen(false);

	const handleLogout = async () => {
		setIsUserMenuOpen(false);
		try {
			await cerrarSesion();
		} catch {
			
		} finally {
			dispatch(clearServerCart());
			dispatch(setCount(0));
			dispatch(clearGuestCart());
			navigate("/", { replace: true });
		}
	};

	const openSearch = () => {
		if (searchQuery.length >= 2) setIsSearchOpen(true);
	};

	const submitSearchToCatalog = () => {
		const searchTerm = query.trim();

		if (searchTerm.length < 2) {
			setSearchError("Enter at least 2 characters to search.");
			setIsSearchOpen(true);
			return;
		}

		setIsSearchOpen(false);
		navigate(`/catalog?search=${encodeURIComponent(searchTerm)}`);
	};

	const goToProduct = (productId: number) => {
		setIsSearchOpen(false);
		setQuery("");
		const selectedPattern = results.find((pattern) => pattern.id === productId);
		if (selectedPattern) navigate(`/catalog?search=${encodeURIComponent(selectedPattern.name)}`);
	};

	const getFirstImage = (product: SearchProduct) => product.images?.[0]?.image || "";

	const goToSidebarSearch = () => {
		closeMenu();
		navigate("/catalog?focusSearch=1");
	};

	return (
		<header className="header">
			<div className="left-section">
				<button
					type="button"
					className={`hamburger ${hovered ? "hover-animate" : ""}`}
					onClick={toggleMenu}
					onMouseEnter={() => setHovered(true)}
					onMouseLeave={() => setHovered(false)}
					aria-label="Toggle category menu"
					aria-expanded={isMenuOpen}
					aria-controls={sidebarId}
				>
					<span className={`bar top ${isDarkText ? "dark" : ""}`} />
					<span className={`bar middle ${isDarkText ? "dark" : ""}`} />
					<span className={`bar bottom ${isDarkText ? "dark" : ""}`} />
				</button>

				<Link
					to="/"
					className={`logo ${isDarkText ? "dark" : ""}`}
					aria-label="Go to homepage"
				>
					K N I T T Y
				</Link>
			</div>

			<div className="right-section">
				{isCompact ? (
					<button
						type="button"
						className="search-icon-btn"
						aria-label="Search products"
						onClick={() => navigate("/catalog?focusSearch=1")}
					>
						<img src={searchIcon} alt="" className="search-icon" />
					</button>
				) : (
					<div className="header-search" ref={searchWrapRef}>
						<label className="srOnly" htmlFor="site-search">
							Search
						</label>

						<input
							id="site-search"
							type="text"
							placeholder="SEARCH"
							className={`search-input ${isDarkText ? "dark" : ""}`}
							aria-label="Search products"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							onFocus={openSearch}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									submitSearchToCatalog();
								}

								if (e.key === "Escape") {
									setIsSearchOpen(false);
								}
							}}
							role="combobox"
							aria-autocomplete="list"
							aria-haspopup="listbox"
							aria-expanded={isSearchOpen}
							aria-controls={searchListId}
							autoComplete="off"
						/>

						{(isSearchOpen || isSearchLoading) && (
							<div
								id={searchListId}
								className="search-dropdown"
								role="listbox"
								aria-label="Search suggestions"
							>
								{isSearchLoading ? (
									<div className="search-dropdown__row search-dropdown__muted">
										Searching…
									</div>
								) : null}

								{!isSearchLoading && searchError ? (
									<div className="search-dropdown__row search-dropdown__error">
										{searchError}
									</div>
								) : null}

								{!isSearchLoading &&
								!searchError &&
								searchQuery.length >= 2 &&
								results.length === 0 ? (
									<div className="search-dropdown__row search-dropdown__muted">
										No matches
									</div>
								) : null}

								{!isSearchLoading && !searchError
									? results.map((p) => {
											const img = getFirstImage(p);

											return (
												<button
													key={p.id}
													type="button"
													className="search-dropdown__item"
													role="option"
													onClick={() => goToProduct(p.id)}
												>
													<span className="search-dropdown__thumb">
														{img ? <img src={img} alt="" /> : null}
													</span>

													<span className="search-dropdown__text">
														<span className="search-dropdown__name">
															{p.name}
														</span>

														{typeof p.in_stock === "boolean" ? (
															<span className="search-dropdown__meta">
																{p.in_stock ? "Available" : "Out of stock"}
															</span>
														) : null}
													</span>
												</button>
											);
										})
									: null}

								{!isSearchLoading && !searchError && results.length > 0 ? (
									<button
										type="button"
										className="search-dropdown__all"
										onClick={submitSearchToCatalog}
									>
										View all results
									</button>
								) : null}
							</div>
						)}
					</div>
				)}

				{usuarioKnitty ? (
					<div className="user-menu-wrap" ref={userMenuWrapRef}>
						<button
							type="button"
							className={`user-menu__btn ${isDarkText ? "dark" : ""}`}
							aria-haspopup="menu"
							aria-expanded={isUserMenuOpen}
							aria-controls={menuId}
							onClick={() => setIsUserMenuOpen((v) => !v)}
							onKeyDown={(e) => e.key === "Escape" && setIsUserMenuOpen(false)}
						>
							<span className="user-menu__avatar" aria-hidden="true">{usuarioKnitty.nombre.slice(0, 1).toUpperCase()}</span>
							<span className="user-menu__identity"><span className="user-menu__signed-in">SIGNED IN</span><span className="user-menu__name">{usuarioKnitty.nombre}</span></span>
							<span className="user-menu__caret" aria-hidden>
								▾
							</span>
						</button>

						{isUserMenuOpen ? (
							<div id={menuId} className="user-menu" role="menu">
								<Link
									to="/dashboard"
									className="user-menu__item"
									role="menuitem"
								>
									PROFILE
								</Link>

								<Link
									to="/wishlist"
									className="user-menu__item"
									role="menuitem"
								>
									WISHLIST
								</Link>

								<Link to="/orders" className="user-menu__item" role="menuitem">
									ORDERS
								</Link>

								<button
									type="button"
									className="user-menu__item user-menu__logout"
									role="menuitem"
									onClick={() => { void handleLogout(); }}
								>
									LOG OUT
								</button>
							</div>
						) : null}
					</div>
				) : (
					<Link
						to="/login-choice"
						className={`login-button ${isDarkText ? "dark" : ""}`}
					>
						LOG IN
					</Link>
				)}

				<Link to="/help" className={`help-button ${isDarkText ? "dark" : ""}`}>
					HELP
				</Link>

				<Link to="/cart" className={`shopping-bag ${isDarkText ? "dark" : ""}`}>
					SHOPPING BAG [{cartCount}]
				</Link>
			</div>

			{isMenuOpen ? (
				<div className="sidebar-backdrop" ref={sidebarBackdropRef}>
					<aside
						id={sidebarId}
						ref={sidebarRef}
						className="sidebar-menu"
						role="dialog"
						aria-label="Category menu"
						tabIndex={-1}
						onKeyDown={(e) => {
							if (e.key === "Escape") closeMenu();
						}}
					>
						<button
							type="button"
							className="sidebar-menu__close"
							onClick={closeMenu}
							aria-label="Close menu"
						>
							×
						</button>

						<div className="sidebar-menu__brand">KNITTY</div>

						<nav className="menu-content" aria-label="Categories">
							<ul>
								<li>
									<Link to="/catalog?category=plushies" onClick={closeMenu}>
										PLUSHIES
									</Link>
								</li>

								<li>
									<Link to="/catalog?category=clothes" onClick={closeMenu}>
										CLOTHES
									</Link>
								</li>

								<li>
									<Link to="/catalog?category=complements" onClick={closeMenu}>
										COMPLEMENTS
									</Link>
								</li>

								<li>
									<Link to="/catalog?category=home" onClick={closeMenu}>
										HOME DECOR
									</Link>
								</li>

							</ul>

							<div className="sidebar-menu__secondary">
								<div className="sidebar-menu__section-label">INFORMATION</div>
								<ul className="sidebar-menu__secondary-list">
									<li>
										<Link to="/about" onClick={closeMenu}>
											ABOUT US
										</Link>
									</li>
									<li>
										<Link to="/size-guide" onClick={closeMenu}>
											SIZE GUIDE
										</Link>
									</li>
									<li>
										<Link to="/faq" onClick={closeMenu}>
											FAQ
										</Link>
									</li>
									<li>
										<Link to="/contact" onClick={closeMenu}>
											CONTACT
										</Link>
									</li>
								</ul>

								<div className="sidebar-menu__section-label">POLICIES</div>
								<ul className="sidebar-menu__secondary-list">
									<li>
										<Link to="/policies/terms-of-service" onClick={closeMenu}>
											TERMS OF SERVICE
										</Link>
									</li>
									<li>
										<Link to="/policies/privacy-policy" onClick={closeMenu}>
											PRIVACY POLICY
										</Link>
									</li>
									<li>
										<Link to="/policies/return-policy" onClick={closeMenu}>
											RETURN POLICY
										</Link>
									</li>
									<li>
										<Link to="/policies/shipping-policy" onClick={closeMenu}>
											SHIPPING POLICY
										</Link>
									</li>
									<li>
										<Link to="/policies/cookie-policy" onClick={closeMenu}>
											COOKIE POLICY
										</Link>
									</li>
								</ul>
							</div>
						</nav>

						<div className="sidebar-menu__bottom">
							<div className="sidebar-menu__actions">
								<button type="button" onClick={goToSidebarSearch}>
									<span className="sidebar-menu__icon sidebar-menu__icon--search" />
									SEARCH
								</button>

								<Link
									to={usuarioKnitty ? "/dashboard" : "/login-choice"}
									className="account-link"
									onClick={closeMenu}
								>
									<span className="sidebar-menu__icon sidebar-menu__icon--account" />
									MY ACCOUNT
								</Link>

								<Link to="/help" onClick={closeMenu}>
									<span className="sidebar-menu__icon sidebar-menu__icon--help" />
									HELP
								</Link>
							</div>

							<div className="sidebar-menu__locale">
								ENGLISH <span /> USD ($)
							</div>
						</div>
					</aside>
				</div>
			) : null}
		</header>
	);
};

export default Header;
