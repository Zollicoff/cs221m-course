<script lang="ts" module>
	import { arrowGlyph, bestSpan } from '../trajectory/arrow';

	/* One small trajectory arrow per section, each the straightest stretch of a different story (none of them
	   the navigator's two), so the rail reads as a family of paths, not a ruler. Chosen once
	   from the stories that move forward most steadily. */
	const STORIES = ['1469084', '1808033', '1596061', '942571', '1670970', '1692290', '748017', '539105'];
	const GLYPHS = STORIES.map((id) => arrowGlyph(id, { tame: 0, span: bestSpan(id) }));
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	/* A notebook's sections as a quiet rail on the window's left edge, as on Anthropic's articles: a small
	   trajectory arrow for each, the one you are in longer and in the logo's colors. Pointing at an arrow names its section in
	   a small white pill beside it. Desktop only: phones keep the navigator's sheet. */
	/* intro: whether the page's opening is an arrow of its own (notebooks); the week pages' rail is only
	   their bridging text's sections (Rhea), the first lit until the second is reached. */
	let { sections, intro = true }: { sections: { id: string; label: string }[]; intro?: boolean } = $props();

	/* The page's opening (title and the text before the first section) is the rail's first arrow, named
	   Introduction though no heading says so (as on Anthropic's articles), so one arrow is always the one
	   you are on, from the moment you arrive. */
	const INTRO = '';
	const entries = $derived(intro ? [{ id: INTRO, label: 'Introduction' }, ...sections] : sections);
	const first = $derived(intro ? INTRO : (sections[0]?.id ?? INTRO));
	let active: string = $state(INTRO);
	$effect.pre(() => {
		if (!active) active = first;
	});
	const uid = $props.id();

	onMount(() => {
		let frame = 0;
		const spy = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				// The last section whose heading has passed a line near the top, where a jump lands it (as the
				// navigator marks sections); at the very end, the last one on screen.
				const line = 5 * parseFloat(getComputedStyle(document.documentElement).fontSize);
				const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
				let found = first;
				for (const s of sections) {
					const top = document.getElementById(s.id)?.getBoundingClientRect().top;
					if (top !== undefined && (top <= line || (atEnd && top < innerHeight))) found = s.id;
				}
				active = found;
			});
		};
		spy();
		addEventListener('scroll', spy, { passive: true });
		addEventListener('resize', spy);
		return () => {
			removeEventListener('scroll', spy);
			removeEventListener('resize', spy);
			cancelAnimationFrame(frame);
		};
	});
</script>

{#if sections.length > 1}
	<nav class="toc" aria-label="Sections">
		<ol>
			{#each entries as s, i (s.id)}
				{@const g = GLYPHS[i % GLYPHS.length]}
				<li>
					<a
						href={s.id ? `#${s.id}` : '#'}
						aria-current={active === s.id ? 'location' : undefined}
						aria-label={s.label}
						onclick={s.id
							? undefined
							: (e) => {
									e.preventDefault();
									scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
								}}
					>
						<svg class="arrow" viewBox={`0 0 ${g.width} ${g.height}`} aria-hidden="true" focusable="false">
							<defs>
								<linearGradient id={`t-${uid}-${i}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={g.width} y2="0">
									<stop offset="0" stop-color="#1a1a1a" />
									<stop offset="0.55" stop-color="#8c1515" />
									<stop offset="1" stop-color="#c4652d" />
								</linearGradient>
							</defs>
							<path class="body" d={g.body} style:--hot={`url(#t-${uid}-${i})`} />
							<path class="head" d={g.head} />
						</svg>
						<span class="name" aria-hidden="true">{s.label}</span>
					</a>
				</li>
			{/each}
		</ol>
	</nav>
{/if}

<style>
	.toc {
		display: none;
	}

	/* Only where the window leaves room beside the widest figures (960px plus the rail on each side), and
	   with a pointer to point with. */
	/* Sticky inside the notebook, as Thinking Machines' contents are: the browser holds it at mid-screen while
	   the notebook scrolls past and lets it go with the notebook's end, so it moves with the page itself.
	   It takes no room (no height; its arrows hang from its middle). */
	@media (hover: hover) and (pointer: fine) and (min-width: 68rem) {
		.toc {
			display: block;
			position: sticky;
			top: 50%;
			z-index: 15;
			width: max-content;
			height: 0;
		}

		.toc ol {
			transform: translateY(-50%);
		}
	}

	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	a {
		position: relative;
		display: flex;
		align-items: center;
		width: max-content;
		height: 1.5rem;
		padding-left: 0.6rem;
		text-decoration: none;
	}

	/* At rest a small grey path; the section you are in a longer one, in the logo's ink to orange. */
	.arrow {
		display: block;
		width: 1.6rem;
		height: auto;
		overflow: visible;
		transition: width 150ms ease;
	}

	.arrow path {
		fill: none;
		stroke: var(--rest);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: stroke 150ms ease;
	}

	a[aria-current='location'] .arrow {
		width: 2.1rem;
	}

	a[aria-current='location'] .body,
	a:hover .body,
	a:focus-visible .body {
		stroke: var(--hot);
	}

	a[aria-current='location'] .head,
	a:hover .head,
	a:focus-visible .head {
		stroke: #c4652d;
	}


	/* The section's name, only for the arrow you point at: a small white pill in the navigator's type,
	   outline and shadow, fading in beside it (Anthropic's is dark; this site's chrome is white). */
	.name {
		position: absolute;
		left: 100%;
		top: 50%;
		margin-left: 0.5rem;
		transform: translate(-0.25rem, -50%);
		padding: 0.25rem 0.85rem;
		border-radius: 999px;
		background: var(--bg);
		box-shadow: var(--chrome-shadow);
		color: var(--ink);
		font-family: var(--font-body);
		font-size: 0.875rem;
		font-weight: var(--ui-weight);
		line-height: 1.25rem;
		white-space: nowrap;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		transition:
			opacity 180ms ease,
			transform 180ms ease,
			visibility 0s 180ms;
	}

	a:hover .name,
	a:focus-visible .name {
		opacity: 1;
		visibility: visible;
		transform: translate(0, -50%);
		transition:
			opacity 180ms ease,
			transform 180ms ease;
	}
</style>
