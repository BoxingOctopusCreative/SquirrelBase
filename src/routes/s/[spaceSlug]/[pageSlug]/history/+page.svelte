<script lang="ts">
	import { Button, Heading, List, Li } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">History of {data.page.title}</Heading>
{#if form?.message}<p class="mb-4">{form.message}</p>{/if}
<List>
	{#each data.revisions as row (row.id)}
		<Li>
			Version {row.version} by {row.authorUsername}
			{#if data.user}
				<form method="POST" action="?/restore" class="inline">
					<input type="hidden" name="version" value={row.version} />
					<Button type="submit" size="xs" color="light">Restore</Button>
				</form>
			{/if}
		</Li>
	{/each}
</List>
