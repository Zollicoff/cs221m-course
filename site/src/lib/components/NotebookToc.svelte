<script lang="ts" module>
	import { arrowGlyph, bestSpan } from '../trajectory/arrow';

	/* One small trajectory arrow per section, each the straightest stretch of a different story (none of them
	   the navigator's or the homepage's), so the rail reads as a family of paths, not a ruler. Chosen once
	   from the stories that move forward most steadily. */
	const STORIES = ['1469084', '1808033', '1596061', '942571', '1670970', '1692290', '748017', '539105'];
	const GLYPHS = STORIES.map((id) => arrowGlyph(id, { tame: 0, span: bestSpan(id) }));
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	/* A notebook's sections and their parts as a quiet rail on the window's left edge, as on Anthropic's
	   articles: an arrow for each (a part's shorter), the one you are in longer and in the logo's colors. Pointing at an arrow names its section in
	   a small white pill beside it. Desktop only: phones keep the navigator's sheet. */
	let { sections }: { sections: { id: string; label: string; level: 2 | 3 }[] } = $props();

	// Parts too, unless that makes the rail taller than a laptop screen can hold (more than 24 arrows, about
	// 28rem): then the sections alone.
	const MOST = 24;
	const rows = $derived(sections.length > MOST ? sections.filter((s) => s.level === 2) : sections);

	let active: string | null = $state(null);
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
				let found: string | null = null;
				for (const s of rows) {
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

{#if rows.length > 1}
	<nav class="toc" aria-label="Sections">
		<ol>
			{#each rows as s, i (s.id)}
				{@const g = GLYPHS[i % GLYPHS.length]}
				<li>
					<a href={`#${s.id}`} class:part={s.level === 3} aria-current={active === s.id ? 'location' : undefined} aria-label={s.label}>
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
							<circle class="tail" cx={g.tail[0]} cy={g.tail[1]} r="1.7" />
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
	@media (hover: hover) and (pointer: fine) and (min-width: 68rem) {
		.toc {
			display: block;
			position: fixed;
			left: 0;
			top: 50%;
			transform: translateY(-50%);
			z-index: 15;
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
		height: 1.15rem;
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
		stroke: rgba(26, 26, 26, 0.5);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: stroke 150ms ease;
	}

	/* The start dot only on the arrow you are in or pointing at, so at rest the rail reads as paths. */
	.tail {
		fill: transparent;
	}

	.part .arrow {
		width: 1.1rem;
	}

	a[aria-current='location'] .arrow {
		width: 2.1rem;
	}

	a.part[aria-current='location'] .arrow {
		width: 1.6rem;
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

	a[aria-current='location'] .tail,
	a:hover .tail,
	a:focus-visible .tail {
		fill: var(--ink);
	}

	/* The section's name, only for the arrow you point at: a small white pill in the navigator's outline and
	   shadow, fading in beside it (Anthropic's is dark; this site's chrome is white). */
	.name {
		position: absolute;
		left: 100%;
		top: 50%;
		margin-left: 0.5rem;
		transform: translate(-0.25rem, -50%);
		padding: 0.2rem 0.75rem;
		border-radius: 999px;
		background: var(--bg);
		box-shadow: var(--chrome-shadow);
		color: var(--ink);
		font-family: var(--font-body);
		font-size: 0.8125rem;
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
