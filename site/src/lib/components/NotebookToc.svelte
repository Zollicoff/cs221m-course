<script lang="ts">
	import { onMount } from 'svelte';

	/* A notebook's sections as a quiet rail of ticks on the window's left edge, as on Anthropic's articles: the
	   section you are in has the longer, darker tick, and pointing at the rail opens it with every section's
	   name. Desktop only: phones keep the navigator's sheet. */
	let { sections }: { sections: { id: string; label: string }[] } = $props();

	let active: string | null = $state(null);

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
		<ul>
			{#each sections as s (s.id)}
				<li>
					<a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
						<span class="tick" aria-hidden="true"></span>
						<span class="name">{s.label}</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<style>
	.toc {
		display: none;
	}

	/* Only where the window leaves room beside the widest figures (960px plus the rail on each side), and
	   with a pointer to open it. */
	@media (hover: hover) and (pointer: fine) and (min-width: 68rem) {
		.toc {
			display: block;
			position: fixed;
			left: 0;
			top: 50%;
			transform: translateY(-50%);
			z-index: 15;
			max-height: 80vh;
			overflow-y: auto;
			padding: 0.75rem 1rem 0.75rem 0;
			border-radius: 0 0.75rem 0.75rem 0;
			font-family: var(--font-body);
			font-size: 0.875rem;
			font-weight: var(--ui-weight);
			line-height: 1.25rem;
			transition: background-color 150ms ease, box-shadow 150ms ease;
		}

		.toc:hover,
		.toc:focus-within {
			background: var(--bg);
			box-shadow: var(--chrome-shadow);
		}
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	a {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 0.4rem 0;
		color: var(--ink-soft);
		text-decoration: none;
	}

	.tick {
		flex: none;
		width: 1.1rem;
		height: 1px;
		/* On the middle of the name's first line. */
		margin-top: 0.625rem;
		margin-right: 0.65rem;
		background: rgba(26, 26, 26, 0.35);
		transition: width 150ms ease, background-color 150ms ease;
	}

	/* The section you are in: a longer tick in ink, its name in the weight the navigator marks with. */
	a[aria-current='location'] .tick {
		width: 1.75rem;
		margin-right: 0;
		background: var(--ink);
	}

	a[aria-current='location'] {
		color: var(--ink);
		font-weight: 500;
	}

	.name {
		display: none;
		max-width: 17rem;
		text-wrap: pretty;
	}

	.toc:hover .name,
	.toc:focus-within .name {
		display: block;
	}

	a:hover {
		color: var(--cardinal);
	}

	a:hover .tick {
		background: var(--cardinal);
	}
</style>
