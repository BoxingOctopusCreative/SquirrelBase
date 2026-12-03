<script lang="ts">
	import { untrack } from 'svelte';
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import PageEditor from '#lib/editor/PageEditor.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let title = $state(untrack(() => form?.title ?? data.title));
	let body = $state(untrack(() => form?.body ?? ''));
</script>

<Heading tag="h1" class="mb-4">New page</Heading>
{#if form?.message}<Alert color="red" class="mb-4">{form.message}</Alert>{/if}
<form method="POST" class="space-y-4">
	<div>
		<Label for="title">Title</Label>
		<Input id="title" name="title" bind:value={title} required />
	</div>
	<PageEditor bind:body />
	<Button type="submit">Save</Button>
</form>
