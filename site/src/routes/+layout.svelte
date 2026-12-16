<script lang="ts">
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { page } from '$app/state';
	import { href, sitePath } from '../lib/paths';
	import { neighbors } from '../lib/sequence';
	import PageNav from '../lib/components/PageNav.svelte';
	import { loadView } from '../lib/view.svelte.ts';
	import { onMount, tick } from 'svelte';
	import { installTapFeedback } from '../lib/tap';

	let { children }: LayoutProps = $props();

	/** Link previews need full image URLs: the preview copy's own, so it never shows the live site's. */
	const origin = import.meta.env.VITE_NOINDEX === '1' ? 'https://rkapur102.github.io/cs221m-course' : 'https://cs221m.github.io';

	onMount(() => installTapFeedback());

	// A reload that lands partway down the page shows it in place, with no intro or fade (app.html marks
	// it before the page paints; Hero and LeadIn skip their intros). Cleared once the page has settled.
	onMount(() => {
		const t = setTimeout(() => delete document.documentElement.dataset.landed, 1000);
		return () => clearTimeout(t);
	});

	onMount(() => {
		loadView();
		// Reveal once the enrolled content has been rendered (see the script in app.html).
		tick().then(() => {
			// Enrolled-only sections are not in the prerendered HTML, so the browser's own
			// fragment scroll misses them; scroll once they exist.
			if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
			document.documentElement.dataset.ready = '';
		});
	});

	const nav = $derived(neighbors(sitePath(page.url.pathname)));
	const hasNav = $derived(Boolean(nav.back || nav.next));
</script>

<svelte:head>
	{#if import.meta.env.VITE_NOINDEX === '1'}
		<!-- Temporary preview: keep search engines out. -->
		<meta name="robots" content="noindex, nofollow" />
	{/if}
	<!-- What a shared link shows (without these, apps picked the first staff photo): the homepage's first
	     story plot alone (apps that crop to a square keep it whole), at the live site's address (crawlers need a full URL). -->
	<meta property="og:site_name" content="CS 221M: Mechanistic Interpretability" />
	<meta property="og:type" content="website" />
	<!-- Week 3's plot, square, for the apps that show a link's image whole (Messages, WhatsApp, Slack); X
	     crops to a wide shape, so it gets Weeks 2 and 4 side by side. -->
	<meta property="og:image" content={`${origin}/og-week-3.png`} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="1200" />
	<meta property="og:image:alt" content="The course's path through a language model's activations, drawn up to Week 3 over a cloud of colored points" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={`${origin}/og-weeks-2-4.png`} />
	<meta name="twitter:image:alt" content="The course's path through a language model's activations, drawn up to Week 2 and up to Week 4, side by side" />
	<!-- Every font the site uses, early: they block until loaded (app.css), and preloading them all
	     means none arrives after its text is on screen (no late pop-in). About 90KB in total. -->
	{#each ['Playfair-Variable', 'Geologica-Variable', 'GeistMono-Variable'] as font (font)}
		<link rel="preload" href={href(`/fonts/${font}.woff2`)} as="font" type="font/woff2" crossorigin="anonymous" />
	{/each}
</svelte:head>

<div class="page" class:with-nav={hasNav}>
	{@render children()}
</div>

{#if hasNav}
	<PageNav />
{/if}

<style>
	/* Sticky footer: the page fills the viewport and the footer takes the leftover space above it. */
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		box-sizing: border-box;
	}

	.page > :global(main) {
		margin-bottom: 5rem;
	}

	.page > :global(.site-footer) {
		margin-top: auto;
	}

	/* The navigator floats 1.25rem from the bottom, about 2.5rem tall. This band, plus the footer's own bottom padding, keeps them clear of footer text. */
	.with-nav {
		padding-bottom: calc(3.5rem + env(safe-area-inset-bottom));
	}
</style>
