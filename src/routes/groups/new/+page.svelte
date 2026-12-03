<script lang="ts">
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">New group</Heading>
{#if form?.message}<Alert color="red" class="mb-4">{form.message}</Alert>{/if}
<form method="POST" class="space-y-4">
	<div>
		<Label for="name">Name</Label>
		<Input id="name" name="name" required />
	</div>
	<Button type="submit">Create group</Button>
</form>
