<script lang="ts">
	import { Alert, Button, Heading, Input, Label, List, Li } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">{data.group.name}</Heading>
{#if form?.message}<Alert class="mb-4">{form.message}</Alert>{/if}
<List class="mb-6">
	{#each data.members as member (member.id)}
		<Li>
			{member.username}
			{#if data.isCreator}
				<form method="POST" action="?/remove" class="inline">
					<input type="hidden" name="userId" value={member.id} />
					<Button type="submit" size="xs" color="light">Remove</Button>
				</form>
			{/if}
		</Li>
	{/each}
</List>
{#if data.isCreator}
	<form method="POST" action="?/add" class="space-y-3">
		<Label for="username">Username</Label>
		<Input id="username" name="username" />
		<Button type="submit">Add member</Button>
	</form>
	<form method="POST" action="?/delete" class="mt-6">
		<Button type="submit" color="red">Delete group</Button>
	</form>
{/if}
