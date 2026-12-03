<script lang="ts">
	import { Alert, Button, Heading, Input, Label, P } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Set up Squirrelbase</Heading>
<P class="mb-4">Create the admin account. This screen closes after that account exists.</P>
{#if form?.message}<Alert color="red" class="mb-4">{form.message}</Alert>{/if}
<form method="POST" class="space-y-4">
	<div>
		<Label for="username">Username</Label>
		<Input id="username" name="username" required />
	</div>
	<div>
		<Label for="email">Email</Label>
		<Input id="email" name="email" type="email" required />
	</div>
	<div>
		<Label for="password">Password</Label>
		<Input id="password" name="password" type="password" required />
	</div>
	<Button type="submit">Create admin account</Button>
</form>
