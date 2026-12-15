<script lang="ts">
	let { html }: { html: string } = $props();
</script>

<div class="prose">
	{@html html}
</div>

<style>
	.prose {
		width: min(var(--measure), 100% - 2 * var(--gutter));
		margin: 0 auto;
		font-size: var(--prose-size);
		line-height: var(--prose-leading);
	}

	.prose :global(p) {
		margin: 0 0 1.4rem;
	}

	/* The bridging texts' headings ("What we did last week"), as the notebooks' section headings. */
	.prose :global(h2) {
		margin: 4rem 0 1rem;
		font-size: 2rem;
		line-height: 1.15;
	}
	/* A lecture within a bridging text: a small sans subheading, as the notebooks' subsections. */
	.prose :global(h3) {
		margin: 2.5rem 0 0.5rem;
		font-family: var(--font-body);
		font-size: 1.25rem;
		font-weight: 500;
		letter-spacing: 0;
		line-height: 1.3;
	}
	.prose > :global(:first-child) {
		margin-top: 0;
	}
	/* The notebooks' phone step. */
	@media (max-width: 640px) {
		.prose :global(h2) {
			margin-top: 3rem;
			font-size: 1.75rem;
		}
		.prose :global(h3) {
			margin-top: 1.875rem;
			font-size: 1.1875rem;
		}
	}

	.prose :global(strong) {
		font-weight: 500;
	}

	.prose :global(em) {
		font-style: italic;
		/* The slant axis itself, for WebKit, which leaves italic upright (app.css). */
		font-variation-settings: 'slnt' -12;
	}

	/* Code names in the text, as in the notebooks' text. */
	.prose :global(code) {
		font-family: var(--font-label);
		font-size: 0.85em;
	}

	.prose :global(ul) {
		margin: 0 0 1.4rem;
		padding-left: 1.4rem;
	}

	.prose :global(li) {
		margin-bottom: 0.6rem;
	}

	.prose :global(hr) {
		border: 0;
		border-top: 1px solid var(--outline);
		margin: 2.5rem 0;
	}

	/* The site's link style (app.css); long addresses may break. */
	.prose :global(a) {
		overflow-wrap: anywhere;
	}
</style>
