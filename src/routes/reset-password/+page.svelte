<script lang="ts">
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Reset password</Heading>
{#if form?.message}<Alert class="mb-4">{form.message}</Alert>{/if}
<form method="POST" class="mb-8 space-y-3">
	<Label for="email">Email</Label>
	<Input id="email" name="email" type="email" required />
	<Button type="submit">Send reset link</Button>
</form>
<form method="POST" action="?/confirm" class="space-y-3">
	<Label for="token">Reset token</Label>
	<Input id="token" name="token" />
	<Label for="password">New password</Label>
	<Input id="password" name="password" type="password" />
	<Button type="submit" color="light">Set password</Button>
</form>
