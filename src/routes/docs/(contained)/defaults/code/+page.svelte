<svelte:head>
	<title>Code Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Code Defaults</h1>
	<p class="docs-lede">
		Monospace and background styles to differentiate code from prose. Includes inline code, code
		blocks, keyboard input, and sample output.
	</p>
</header>

<section>
	<h2>Inline Code</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inline code uses a 7% background with padding and border-radius. The font size is 1em, the size
		of its sentence: here the monospace face has the same x-height as the text face (1100 of 2000).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Use <code>@import '@ergoui/ergoui'</code> to include all styles. The main entry point is
			<code>src/lib/styles/index.css</code> which imports all submodules.
		</p>
		<p>
			Variables like <code>--ergo-ring-width</code> and <code>--ergo-touch-min</code> are defined in
			<code>tokens.css</code>. Use <code>color-mix()</code> for theme-agnostic borders.
		</p>
		<p>
			Run <code>bun run dev</code> to start development, or <code>bun run build</code> for production.
		</p>
	</div>
</section>

<section>
	<h2>Code Blocks</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Pre-formatted code blocks have a 7% background, 1rem padding, 0.75rem border-radius, horizontal
		scrolling for overflow, 1em font size, and 3rem leading.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Heading defaults code example"><code
				>{'@layer base {\n  h1 { font-size: calc(24 / 12 * 1em); font-weight: 700; } /* 3xl */\n  h2 { font-size: calc(20 / 12 * 1em); font-weight: 700; } /* 2xl */\n  h3 { font-size: calc(16 / 12 * 1em); font-weight: 700; } /* xl */\n  h4 { font-size: calc(14 / 12 * 1em); font-weight: 600; } /* lg */\n  h5 { font-size: calc(12 / 12 * 1em); font-weight: 600; } /* base */\n  h6 { font-size: calc(12 / 12 * 1em); font-weight: 600; font-style: italic; }\n}'}</code
			></pre>

		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Design tokens code example"><code
				>{'// ErgoUI design tokens\n:root {\n  --ergo-ring-width: 2px;\n  --ergo-ring-offset: 2px;\n  --ergo-ring-color: currentColor;\n  --ergo-ring-offset-color: Canvas;\n  --ergo-touch-min: 3.5rem;\n}'}</code
			></pre>
	</div>
</section>

<section>
	<h2>Long Code Lines</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Code blocks use overflow-x: auto so long lines scroll horizontally instead of breaking the
		layout.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Long code line example"><code
				>{'a { color: var(--ergo-link-color, inherit); text-decoration: underline; text-underline-offset: 0.15em; text-decoration-thickness: max(1px, 0.0625em); }'}</code
			></pre>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		This block carries <code>tabindex="0"</code>, <code>role="region"</code> and an
		<code>aria-label</code>. A scrollable region that cannot take focus cannot be scrolled by
		keyboard, so its overflowing content is unreachable without a pointer (WCAG 2.1.1). Chrome and
		Firefox now focus overflowing containers automatically; Safari does not, and CSS cannot add
		<code>tabindex</code> — so the library documents this rather than fixing it. See
		<code>elements/grouping/pre.css</code>.
	</p>
</section>

<section>
	<h2>Keyboard Input</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The kbd element renders with a 1px border, subtle box-shadow, and padding to resemble a physical
		key cap. Font size is 1em.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to save.</p>
		<p>
			Open the command palette with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> or
			<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> on macOS.
		</p>
		<p>Use <kbd>Tab</kbd> to move focus and <kbd>Escape</kbd> to dismiss.</p>
		<p>
			Copy with <kbd>Ctrl</kbd>+<kbd>C</kbd>, paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>, undo with
			<kbd>Ctrl</kbd>+<kbd>Z</kbd>.
		</p>
	</div>
</section>

<section>
	<h2>Sample Output</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The samp element is the size of its sentence (1em) for sample program output. It inherits the
		monospace font family.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			The compiler returned: <samp>Build successful. 0 errors, 0 warnings.</samp>
		</p>
		<p>
			If the build fails, you may see: <samp>Error: Cannot resolve module '@ergoui/ergoui'</samp>
		</p>
		<p>
			Expected output: <samp>Server running on http://localhost:5173</samp>
		</p>
	</div>
</section>

<section>
	<h2>Mixed Code Elements</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inline code, keyboard input, and sample output used together in context.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Type <code>npm install @ergoui/ergoui</code> and press <kbd>Enter</kbd>. You should see:
			<samp>added 1 package in 2s</samp>
		</p>
		<p>
			Then add <code>@import '@ergoui/ergoui'</code> to your CSS and run <code>bun run dev</code>.
			Press
			<kbd>Ctrl</kbd>+<kbd>C</kbd> to stop the server.
		</p>
	</div>
</section>
