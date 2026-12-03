<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import PageEditor from '#lib/editor/PageEditor.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let title = $state(untrack(() => form?.title ?? data.page.title));
	let body = $state(untrack(() => form?.body ?? data.page.body));
</script>

<Heading tag="h1" class="mb-4">Edit {data.page.title}</Heading>
{#if form?.message}<Alert color="red" class="mb-4">{form.message}</Alert>{/if}
{#if form && 'saved' in form && form.saved}
	<Alert color="yellow" class="mb-4">Newer saved text: {form.saved}</Alert>
{/if}
<form method="POST" class="space-y-4">
	<input type="hidden" name="version" value={data.page.version} />
	<div>
		<Label for="title">Title</Label>
		<Input id="title" name="title" bind:value={title} required />
	</div>
	<PageEditor bind:body />
	<Button type="submit">Save</Button>
</form>
<form method="POST" action="?/upload" enctype="multipart/form-data" class="mt-6 space-y-3">
	<input type="hidden" name="title" value={title} />
	<input type="hidden" name="body" value={body} />
	<Label for="image">Upload an image</Label>
	<Input id="image" name="image" type="file" accept="image/png,image/jpeg,image/gif,image/webp" />
	<Button type="submit" color="light">Add image</Button>
</form>
