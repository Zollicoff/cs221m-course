<script lang="ts">
	import TrajectoryLogo from './TrajectoryLogo.svelte';
	import { logo } from '../logo.svelte';
	import { page } from '$app/state';
	import { crumbsFor } from '../breadcrumbs';
	import { href, sitePath } from '../paths';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';

	let { storyId }: { storyId: string } = $props();

	// The navigator's home mark draws this same trajectory (PageNav).
	$effect.pre(() => {
		logo.storyId = storyId;
	});

	// The way back up, beside the logo (home): Week 2 / Lecture 4 / Notebook.
	const crumbs = $derived(crumbsFor(sitePath(page.url.pathname)));

	/* As on Anthropic's and Thinking Machines' pages: the bar stays at the top of the screen, steps away
	   while the reader scrolls down, and comes back as soon as they scroll up. A jump within the page (the
	   contents, the section rail) leaves it away, so it never covers the heading the jump landed on. */
	let away = $state(false);
	let pinned = $state(false);
	let armed = $state(false);
	let bar: HTMLElement | undefined = $state();
	onMount(() => {
		let last = scrollY;
		let quietUntil = 0;
		const onScroll = () => {
			const y = Math.max(0, scrollY);
			const dy = y - last;
			last = y;
			armed = true;
			pinned = y > 0;
			if (y <= (bar?.offsetHeight ?? 0)) away = false;
			else if (dy > 2) away = true;
			else if (dy < -2 && performance.now() > quietUntil) away = false;
		};
		const onClick = (e: MouseEvent) => {
			const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
			if (a && a.pathname === location.pathname) {
				quietUntil = performance.now() + 1000;
				away = true;
			}
		};
		// A reload put back partway down the page fires no scroll, so set the band from where the page is now,
		// and again once SvelteKit has restored the scroll position.
		pinned = scrollY > 0;
		requestAnimationFrame(() => (pinned = scrollY > 0));
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('click', onClick, true);
		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('click', onClick, true);
		};
	});
	afterNavigate(() => (away = false));

	/* "Materials from Spring 2026" at the bar's right end (Michael and Amir: so no one takes it for a course
	   running now, or one covering later work). Where the crumbs leave too little room it shortens to
	   "Spring 2026", then steps away (the footer says it too), so the crumbs never wrap for it. It keeps at
	   least 2rem from the crumbs: over twice the bar's widest space within a group (0.9rem, logo to crumbs),
	   so it reads as apart from them. Measured against the crumbs' own width, which differs page to page. */
	let fit: 'full' | 'short' | 'none' = $state('none');
	let crumbsEl: HTMLElement | undefined = $state();
	let fullEl: HTMLElement | undefined = $state();
	let shortEl: HTMLElement | undefined = $state();
	function place() {
		if (!bar || !fullEl || !shortEl) return;
		const cs = getComputedStyle(bar);
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const gap = parseFloat(cs.columnGap) || 0;
		let used = (bar.firstElementChild as HTMLElement).getBoundingClientRect().width;
		if (crumbsEl) {
			const items = [...crumbsEl.children];
			used += gap + items.reduce((w, li) => w + li.getBoundingClientRect().width, 0);
		}
		const free = bar.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - used - 2 * rem;
		// Where the crumbs already say "Materials", only "Spring 2026", so the word is not said twice (Rhea).
		const saysMaterials = crumbs.some((c) => /materials/i.test(c.label));
		fit = !saysMaterials && free >= fullEl.offsetWidth ? 'full' : free >= shortEl.offsetWidth ? 'short' : 'none';
	}
	onMount(() => {
		const ro = new ResizeObserver(place);
		if (bar) ro.observe(bar);
		document.fonts?.ready.then(place);
		return () => ro.disconnect();
	});
	$effect(() => {
		void crumbs;
		void crumbsEl;
		place();
	});
</script>

<nav class="topbar" class:away class:pinned class:armed aria-label="Site" bind:this={bar}>
	<TrajectoryLogo {storyId} />
	{#if crumbs.length}
		<ol class="crumbs" bind:this={crumbsEl}>
			{#each crumbs as c (c.label)}
				<li>
					{#if c.href}<a href={href(c.href)}>{c.label}</a>{:else}<span aria-current="page">{c.label}</span>{/if}
				</li>
			{/each}
		</ol>
	{/if}
	{#if fit !== 'none'}<span class="term">{fit === 'full' ? 'Materials from Spring 2026' : 'Spring 2026'}</span>{/if}
	<span class="term measure" aria-hidden="true" bind:this={fullEl}>Materials from Spring 2026</span>
	<span class="term measure" aria-hidden="true" bind:this={shortEl}>Spring 2026</span>
</nav>

<style>
	/* On arrival at the homepage, hidden until its intro ends; then it drops in from above the screen. */
	/* Landing mid-page on a reload: already in place, no entrance. */
	:global(html[data-landed]) .topbar {
		transition: none;
	}
	:global(html[data-entering]) .topbar {
		opacity: 0;
		visibility: hidden;
		transform: translateY(-100%);
	}

	.topbar {
		/* Quick, as the reference's header (about a third of a second, most of it at the start). */
		transition:
			opacity 350ms ease-out,
			transform 350ms cubic-bezier(0.33, 1, 0.68, 1);
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 18;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.9rem;
		/* A little shorter than Anthropic's 5.25rem (Rhea): the 4rem logo centered with 0.375rem above and
		   below, on every screen. */
		height: 4.75rem;
		padding: 0 var(--gutter);
	}

	/* In the label type of the buttons and "CS 221M": the steps above in soft ink, the page you are on in
	   ink, slashes between them. */
	.crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-label);
		font-size: 0.75rem;
		font-weight: var(--label-regular);
		text-transform: uppercase;
		letter-spacing: var(--label-tracking);
		line-height: 1.25rem;
	}

	/* At the bar's right end, in the crumbs' label type, quiet. */
	.term {
		margin-left: auto;
		flex: none;
		font-family: var(--font-label);
		font-size: 0.75rem;
		font-weight: var(--label-regular);
		text-transform: uppercase;
		letter-spacing: var(--label-tracking);
		line-height: 1.25rem;
		color: var(--ink-soft);
		white-space: nowrap;
	}

	.term.measure {
		position: absolute;
		visibility: hidden;
		pointer-events: none;
	}
	/* A crumb never breaks inside itself, so its width is its own (and the label's room is measured right). */
	.crumbs li {
		white-space: nowrap;
	}

	/* The slash after each crumb but the last, so when the crumbs wrap (narrow phones) a line ends with one
	   and none starts with it. */
	.crumbs li:not(:last-child)::after {
		content: '/';
		margin: 0 0.5em;
		color: rgba(26, 26, 26, 0.35);
	}

	.crumbs a {
		color: var(--ink-soft);
		text-decoration: none;
		transition: color var(--link-ease);
	}

	.crumbs a:hover {
		color: var(--cardinal);
	}

	.crumbs [aria-current='page'] {
		color: var(--ink);
	}
	/* The logo at its full 4rem, one size everywhere and always (Rhea, 12/15: the bar has room for it).
	   Once the page has moved, the bar is a plain white band, so text passes under it. */
	.topbar.pinned,
	/* A reload put back partway down the page (marked before the first paint, app.html): white from the
	   first frame, before the app starts, so the strip under the phone's clock never flickers. */
	:global(html[data-landed]) .topbar {
		background: var(--bg);
	}
	.topbar.away {
		translate: 0 -100%;
	}
	:global(html) .topbar.armed {
		transition:
			translate 250ms cubic-bezier(0.33, 1, 0.68, 1),
			background-color 150ms ease;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html) .topbar.armed {
			transition: none;
		}
	}
</style>
