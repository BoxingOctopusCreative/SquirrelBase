<script lang="ts">
	import { Alert, Button, Heading, Input, Label } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Account</Heading>
{#if data.admin}<p class="mb-4">Site admin</p>{/if}
{#if form?.message}<Alert class="mb-4">{form.message}</Alert>{/if}
<form method="POST" action="?/username" class="mb-6 space-y-3">
	<Label for="username">Username</Label>
	<Input id="username" name="username" value={data.username} />
	<Button type="submit">Save username</Button>
</form>
<p class="mb-4">Discord is {data.hasDiscord ? 'connected' : 'not connected'}.</p>
<form method="POST" action="?/signOut">
	<Button type="submit" color="light">Sign out</Button>
</form>
