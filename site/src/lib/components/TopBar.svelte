<script lang="ts">
	import TrajectoryLogo from './TrajectoryLogo.svelte';
	import { logo } from '../logo.svelte';
	import { page } from '$app/state';
	import { crumbsFor } from '../breadcrumbs';
	import { href, sitePath } from '../paths';

	let { storyId }: { storyId: string } = $props();

	// The navigator's home mark draws this same trajectory (PageNav).
	$effect.pre(() => {
		logo.storyId = storyId;
	});

	// The way back up, beside the logo (home): Week 2 / Lecture 4 / Notebook.
	const crumbs = $derived(crumbsFor(sitePath(page.url.pathname)));
</script>

<nav class="topbar" aria-label="Site">
	<TrajectoryLogo {storyId} />
	{#if crumbs.length}
		<ol class="crumbs">
			{#each crumbs as c (c.label)}
				<li>
					{#if c.href}<a href={href(c.href)}>{c.label}</a>{:else}<span aria-current="page">{c.label}</span>{/if}
				</li>
			{/each}
		</ol>
	{/if}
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
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 5;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.9rem;
		padding: 1.25rem var(--gutter);
	}

	/* In the navigator's interface type: the steps above in soft ink, the page you are on in ink, slashes
	   between them. */
	.crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-body);
		font-size: 0.875rem;
		font-weight: var(--ui-weight);
		line-height: 1.25rem;
	}

	.crumbs li + li::before {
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
	/* Phones: less above the logo (the status bar already sits above them). */
	@media (max-width: 640px) {
		.topbar {
			padding-top: 0.75rem;
		}
	}
</style>
