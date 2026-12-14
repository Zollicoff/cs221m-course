<script lang="ts">
	/**
	 * A notebook's Plotly chart. Its saved image shows at once; when the chart nears the screen, plotly.js (what
	 * Colab draws these with) loads, once per page, and the live chart takes the image's place, so its points
	 * answer the pointer as they do in Colab. Set in the site's type, on the page's own background.
	 *
	 * Only where there is a pointer to hover with: on touch screens the live chart adds nothing, and these
	 * charts, drawn for a wide notebook, crush their plot into a phone's column, so the saved image (scaled
	 * as a whole) stays. By the device, not the window's width.
	 */
	let { data, src, width, height }: { data: string; src?: string; width?: number; height?: number } = $props();

	let box: HTMLDivElement;
	let frame: HTMLDivElement;
	let live = $state(false);
	/** The size the notebook drew the chart at, when it set one; the chart is drawn at that size and scaled. */
	let native = $state<{ w: number; h: number } | null>(null);
	let room = $state(0);
	/** A chart with a fixed shape (equal axes: a heatmap's square cells), drawn at its own proportions. */
	let fit = $state<number | null>(null);
	const scale = $derived(native ? Math.min(1, room / native.w) : 1);

	$effect(() => {
		// On a touch screen a chart without a saved picture still draws, but as a still image, so a finger on it
		// scrolls the page.
		const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
		if (!fine && src) return;
		let gone = false;
		const ro = new ResizeObserver(() => (room = frame.parentElement!.clientWidth));
		ro.observe(frame.parentElement!);
		const io = new IntersectionObserver(
			async (entries) => {
				if (!entries.some((e) => e.isIntersecting)) return;
				io.disconnect();
				const [{ default: Plotly }, fig] = await Promise.all([
					import('plotly.js-dist-min'),
					fetch(data).then((r) => r.json())
				]);
				if (gone) return;
				const font = getComputedStyle(document.documentElement).getPropertyValue('--font-body');
				const own = fig.layout ?? {};
				const style = {
					font: { ...own.font, family: font, color: '#1a1a1a' },
					paper_bgcolor: 'rgba(0,0,0,0)',
					plot_bgcolor: own.plot_bgcolor ?? 'rgba(0,0,0,0)'
				};
				room = frame.parentElement!.clientWidth;
				if (own.width && own.height && own.width > room) {
					// Wider than its column: drawn at the notebook's size and the whole chart, type included,
					// scaled down together (as its saved image is), so the plot is never crushed.
					native = { w: own.width, h: own.height };
					await Plotly.newPlot(box, fig.data, { ...own, ...style, autosize: false }, { displayModeBar: false, scrollZoom: false, staticPlot: !fine });
				} else {
					// The column's full width, at the notebook's proportions (or its saved image's), the type at
					// its own size: a chart has no pixels to run out of.
					// No taller than a screen's worth (36rem), as the figures: the plot is redrawn to fit, not squeezed.
					const most = 36 * parseFloat(getComputedStyle(document.documentElement).fontSize);
					const h = Math.min(
						most,
						own.width && own.height
							? Math.round((room * own.height) / own.width)
							: width && height
								? Math.round((room * height) / width)
								: (own.height ?? 450)
					);
					// Equal axes keep the plot square however wide the chart is drawn, so stretched to the column it
					// sits mid-plot with its color scale pushed out to the far edge, the whole off center. Those keep
					// the notebook's proportions at that height, centered.
					const fixed = Object.keys(own).some((k) => /^[xy]axis\d*$/.test(k) && own[k]?.scaleanchor);
					if (fixed && own.width && own.height) {
						fit = Math.min(room, Math.round((h * own.width) / own.height));
						await Plotly.newPlot(box, fig.data, { ...own, ...style, autosize: false, width: fit, height: h }, { displayModeBar: false, scrollZoom: false, staticPlot: !fine });
					} else {
						await Plotly.newPlot(box, fig.data, { ...own, ...style, width: undefined, autosize: true, height: h }, { displayModeBar: false, responsive: true, scrollZoom: false, staticPlot: !fine });
					}
				}
				live = true;
			},
			{ rootMargin: '400px 0px' }
		);
		io.observe(frame);
		return () => {
			gone = true;
			io.disconnect();
			ro.disconnect();
		};
	});
</script>

<figure class="chart" class:live>
	{#if src && !live}
		<img {src} {width} {height} alt="" loading="lazy" decoding="async" />
	{/if}
	<div
		class="frame"
		bind:this={frame}
		style:width={native ? `${native.w * scale}px` : fit ? `${fit}px` : undefined}
		style:height={native ? `${native.h * scale}px` : undefined}
	>
		<div class="plot" bind:this={box} style:transform={native && scale < 1 ? `scale(${scale})` : undefined}></div>
	</div>
</figure>

<style>
	.chart {
		margin: 0;
	}

	.frame {
		margin: 0 auto;
	}

	.plot {
		transform-origin: 0 0;
	}

	img {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 0 auto;
	}
</style>
