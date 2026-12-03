<script lang="ts">
	import { Alert, Button, Heading, Input, Label, Select } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">New space</Heading>
{#if form?.message}<Alert color="red" class="mb-4">{form.message}</Alert>{/if}
<form method="POST" class="space-y-4">
	<div>
		<Label for="name">Name</Label>
		<Input id="name" name="name" required />
	</div>
	<div>
		<Label for="visibility">Who can read</Label>
		<Select id="visibility" name="visibility">
			<option value="public">Public</option>
			<option value="private">Private</option>
			<option value="group">Group</option>
		</Select>
	</div>
	<Button type="submit">Create space</Button>
</form>
