<script lang="ts">
	import LeadIn from '#lib/components/LeadIn.svelte';
	import NextStep from '#lib/components/NextStep.svelte';
	import { bridgingHtml } from '../../lib/bridging';
	import { base } from '../../lib/paths';
	import { closing, courseStoryId, progressFor } from '../../lib/course';

	import { arrowGlyph, bestSpan } from '../../lib/trajectory/arrow';

	/* The sign-off on its own line, led by the rail's first arrow in the logo's colors in place of a dash. */
	const g = arrowGlyph('1469084', { tame: 0, span: bestSpan('1469084') });
	const arrow = `<svg class="signoff-arrow" viewBox="0 0 ${g.width} ${g.height}" aria-hidden="true" focusable="false"><defs><linearGradient id="signoff-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${g.width}" y2="0"><stop offset="0" stop-color="#1a1a1a"/><stop offset="0.55" stop-color="#8c1515"/><stop offset="1" stop-color="#c4652d"/></linearGradient></defs><path d="${g.body}" stroke="url(#signoff-g)"/><path d="${g.head}" stroke="#c4652d"/></svg>`;
	const html = bridgingHtml(closing.bridging, base).replace(
		'<p>The CS 221M Staff</p>',
		`<p class="signoff">${arrow}The CS 221M Staff</p>`
	);
</script>

<svelte:head>
	<title>Closing | CS 221M</title>
</svelte:head>

<LeadIn
	storyId={courseStoryId}
	{html}
	progress={progressFor('closing')}
	markerLabel="The end!"
	markerColor="#eab651"
	markerRing="#8c1515"
>
	{#snippet header()}
		<h1>Closing</h1>
		<p class="done">You've reached the end of the course!</p>
	{/snippet}
	{#snippet footer()}
		<NextStep />
	{/snippet}
</LeadIn>

<style>
	h1 {
		/* Page title: 7% of the width, from 2.6rem up to 4rem (smooth, and one way with the width). */
		font-size: clamp(2.6rem, 7vw, 4rem);
	}

	.done {
		margin: 0.75rem 0 0;
		font-family: var(--font-body);
		font-size: 1.1rem;
		line-height: var(--prose-leading);
		color: var(--muted);
	}

	:global(.signoff) {
		display: flex;
		align-items: center;
		gap: 0.5em;
	}
	:global(.signoff-arrow) {
		width: 1.75em;
		height: auto;
		flex: none;
		fill: none;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
