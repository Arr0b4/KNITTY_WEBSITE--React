import { type RefObject, useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
	return Array.from(
		container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
	);
}




























export function useDialogDismiss(
	overlayRef: RefObject<HTMLElement | null>,
	contentRef: RefObject<HTMLElement | null>,
	onClose: () => void,
	active = true,
) {
	const onCloseRef = useRef(onClose);

	useEffect(() => {
		onCloseRef.current = onClose;
	});

	
	
	
	// biome-ignore lint/correctness/useExhaustiveDependencies: see comment above
	useEffect(() => {
		if (!active) return;

		const previouslyFocused = document.activeElement as HTMLElement | null;
		contentRef.current?.focus();

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				onCloseRef.current();
				return;
			}

			if (e.key !== "Tab") return;

			const container = contentRef.current;
			if (!container) return;

			const focusables = getFocusableElements(container);
			const activeEl = document.activeElement as HTMLElement | null;

			if (focusables.length === 0) {
				e.preventDefault();
				container.focus();
				return;
			}

			const first = focusables[0];
			const last = focusables[focusables.length - 1];

			if (activeEl === container) {
				e.preventDefault();
				(e.shiftKey ? last : first).focus();
				return;
			}

			if (e.shiftKey && activeEl === first) {
				e.preventDefault();
				last.focus();
				return;
			}

			if (!e.shiftKey && activeEl === last) {
				e.preventDefault();
				first.focus();
			}
		};

		const onOverlayMouseDown = (e: MouseEvent) => {
			if (e.target === overlayRef.current) onCloseRef.current();
		};

		window.addEventListener("keydown", onKeyDown);
		overlayRef.current?.addEventListener("mousedown", onOverlayMouseDown);

		return () => {
			window.removeEventListener("keydown", onKeyDown);
			overlayRef.current?.removeEventListener("mousedown", onOverlayMouseDown);
			previouslyFocused?.focus();
		};
		
		
		
	}, [active]);
}
