/**
 * A pill whose label wraps (a long notebook name on a phone) fits its widest line, so it stays a pill around
 * its text. CSS alone cannot do this: a wrapped box keeps the full width it was allowed, however short its
 * lines end up. Use on the pill's label: `<span class="label" use:hug>`, the label filling the pill's content box.
 *
 * A label on one line is left alone. The fit is redone when the column changes width (rotating a phone,
 * resizing a window) and once the fonts have loaded, each time from the pill's natural width, so it never
 * keeps a width measured for another screen or another font.
 */
export function hug(label: HTMLElement) {
	const pill = label.parentElement;
	const column = pill?.parentElement;
	if (!pill || !column) return {};

	let frame = 0;
	let lastColumnWidth = -1;

	function fit() {
		pill!.style.width = '';
		const range = document.createRange();
		range.selectNodeContents(label);
		// One rect per piece of text per line: join them by line and take the widest line.
		const lines = new Map<number, { left: number; right: number }>();
		for (const r of range.getClientRects()) {
			if (r.width === 0) continue;
			const key = Math.round(r.top + r.height / 2);
			const near = [...lines.keys()].find((k) => Math.abs(k - key) < r.height / 2);
			const line = near === undefined ? undefined : lines.get(near);
			if (line) {
				line.left = Math.min(line.left, r.left);
				line.right = Math.max(line.right, r.right);
			} else lines.set(key, { left: r.left, right: r.right });
		}
		range.detach();
		if (lines.size < 2) return;
		const widest = Math.max(...[...lines.values()].map((l) => l.right - l.left));
		// The pill's padding and border: what it has beyond its label.
		const extra = pill!.getBoundingClientRect().width - label.getBoundingClientRect().width;
		// Rounded up, plus a pixel, so subpixel text never finds the line a hair too short and breaks again.
		pill!.style.width = `${Math.ceil(widest + extra) + 1}px`;
	}

	function schedule() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(fit);
	}

	// The column, not the pill: the pill's own width is what fit() sets.
	const observer = new ResizeObserver(() => {
		const w = column.clientWidth;
		if (w === lastColumnWidth) return;
		lastColumnWidth = w;
		schedule();
	});
	observer.observe(column);
	document.fonts?.ready.then(schedule);
	document.fonts?.addEventListener?.('loadingdone', schedule);

	return {
		destroy() {
			observer.disconnect();
			document.fonts?.removeEventListener?.('loadingdone', schedule);
			cancelAnimationFrame(frame);
			pill.style.width = '';
		}
	};
}
