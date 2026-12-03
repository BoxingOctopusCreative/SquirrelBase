<script lang="ts">
	import { Alert, Button, Heading, Input, Label, List, Li, Select } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Access for {data.space.name}</Heading>
{#if form?.message}<Alert class="mb-4">{form.message}</Alert>{/if}
<form method="POST" action="?/visibility" class="mb-6 space-y-3">
	<Label for="visibility">Visibility</Label>
	<Select id="visibility" name="visibility" value={data.space.visibility}>
		<option value="public">Public</option>
		<option value="private">Private</option>
		<option value="group">Group</option>
	</Select>
	<Button type="submit">Save</Button>
</form>
<Heading tag="h2" class="mb-2 text-lg">Invites</Heading>
<List class="mb-4">
	{#each data.invites as invite (invite.id)}
		<Li>
			{invite.username}
			<form method="POST" action="?/uninvite" class="inline">
				<input type="hidden" name="userId" value={invite.id} />
				<Button type="submit" size="xs" color="light">Remove</Button>
			</form>
		</Li>
	{/each}
</List>
<form method="POST" action="?/invite" class="mb-6 space-y-3">
	<Label for="username">Username</Label>
	<Input id="username" name="username" />
	<Button type="submit">Invite</Button>
</form>
<Heading tag="h2" class="mb-2 text-lg">Groups</Heading>
<List class="mb-4">
	{#each data.groups as item (item.id)}
		<Li>
			{item.name}
			<form method="POST" action="?/clear" class="inline">
				<input type="hidden" name="groupId" value={item.id} />
				<Button type="submit" size="xs" color="light">Remove</Button>
			</form>
		</Li>
	{/each}
</List>
<form method="POST" action="?/select" class="space-y-3">
	<Label for="groupId">Group id</Label>
	<Input id="groupId" name="groupId" />
	<Button type="submit">Select group</Button>
</form>
<form method="POST" action="?/delete" class="mt-6">
	<Button type="submit" color="red">Delete space</Button>
</form>
