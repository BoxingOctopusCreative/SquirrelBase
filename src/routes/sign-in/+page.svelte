<script lang="ts">
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Sign in</Heading>
{#if data.message || form?.message}
	<Alert color="red" class="mb-4">{form?.message || data.message}</Alert>
{/if}
<form method="POST" class="space-y-4">
	<div>
		<Label for="identifier">Email or username</Label>
		<Input id="identifier" name="identifier" required />
	</div>
	<div>
		<Label for="password">Password</Label>
		<Input id="password" name="password" type="password" required />
	</div>
	<Button type="submit">Sign in</Button>
</form>
<p class="mt-4"><a href="/sign-up">Create an account</a></p>
<p class="mt-2"><a href="/reset-password">Reset a password</a></p>
<p class="mt-2"><a href="/sign-in/discord">Sign in with Discord</a></p>
