<script lang="ts">
	import { Button, ButtonGroup, Textarea } from 'flowbite-svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import Link from '@tiptap/extension-link';
	import Image from '@tiptap/extension-image';
	import { Markdown } from '@tiptap/markdown';

	let { body = $bindable('') }: { body?: string } = $props();
	let mode = $state<'markdown' | 'rich'>('markdown');

	function richtext(node: HTMLDivElement) {
		const editor = new Editor({
			element: node,
			extensions: [
				StarterKit.configure({ link: false }),
				Link.configure({ autolink: false, openOnClick: false }),
				Image,
				Markdown
			],
			content: body,
			contentType: 'markdown',
			onUpdate: ({ editor: current }) => {
				body = current.getMarkdown();
			}
		});
		return () => editor.destroy();
	}
</script>

<ButtonGroup class="mb-3">
	<Button type="button" color={mode === 'markdown' ? 'primary' : 'light'} onclick={() => (mode = 'markdown')}>
		Markdown
	</Button>
	<Button type="button" color={mode === 'rich' ? 'primary' : 'light'} onclick={() => (mode = 'rich')}>
		Rich text
	</Button>
</ButtonGroup>

{#if mode === 'markdown'}
	<Textarea
		bind:value={body}
		rows={16}
		name="body"
		class="border-line bg-canopy text-lichen"
	/>
{:else}
	<div class="wiki-editor rounded-base border border-line bg-canopy p-3 text-lichen" {@attach richtext}></div>
	<input type="hidden" name="body" value={body} />
{/if}
