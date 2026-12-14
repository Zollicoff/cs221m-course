import { animate } from './trajectory/animate';

export type IntroPhase = 'drawing' | 'done';

/** Session key set once the homepage intro has played: later arrivals in the visit show it drawn. */
export const INTRO_SEEN_KEY = 'cs221m-intro-seen';

interface ArrivalInfo {
	/** SvelteKit navigation type: 'enter' on load, 'link', 'goto', 'popstate', ... */
	type: string;
	/** Path navigated from, or null on first load. */
	fromPath: string | null;
	toPath: string;
	hash: string;
	reduced: boolean;
	/** The intro already played this session. */
	seen?: boolean;
}

/**
 * Whether the homepage intro should play for this arrival: once a visit, on load or when coming from
 * another route. Never for reduced motion, a hash target, Back/Forward, in-page navigation while already
 * on the page, or once it has played this session.
 */
export function shouldPlayIntro({ type, fromPath, toPath, hash, reduced, seen = false }: ArrivalInfo): boolean {
	if (seen || reduced || hash !== '' || type === 'popstate') return false;
	return fromPath === null || fromPath !== toPath;
}

interface IntroOptions {
	drawMs?: number;
	onDone?: () => void;
	/** Called only when the intro runs to its end on its own, never after skip(). */
	onComplete?: () => void;
}

/**
 * Drives the homepage intro: the plots draw in (on their slow turn, no spin), then done.
 * `skip()` jumps straight to the finished state; repeated calls are harmless.
 */
export class IntroController {
	phase = $state<IntroPhase>('drawing');
	/** Linear draw-in progress, 0..1. Callers apply their own easing. */
	progress = $state(0);

	#ctrl = new AbortController();
	#drawMs: number;
	#onDone?: () => void;
	#onComplete?: () => void;

	constructor({ drawMs = 1600, onDone, onComplete }: IntroOptions = {}) {
		this.#onComplete = onComplete;
		this.#drawMs = drawMs;
		this.#onDone = onDone;
	}

	async start(): Promise<void> {
		const { signal } = this.#ctrl;
		if (this.phase === 'done' || signal.aborted) return;
		await animate(this.#drawMs, (t) => (this.progress = t), { ease: (t) => t, signal });
		const natural = !signal.aborted;
		this.#finish();
		if (natural) this.#onComplete?.();
	}

	skip(): void {
		this.#ctrl.abort();
		this.#finish();
	}

	#finish() {
		if (this.phase === 'done') return;
		this.progress = 1;
		this.phase = 'done';
		this.#onDone?.();
	}
}
