<script lang="ts">
	import { Button, Heading, Input, Label, List, Li, P } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Search</Heading>
<form method="GET" class="mb-6 flex gap-2">
	<div class="grow">
		<Label for="q" class="sr-only">Search</Label>
		<Input id="q" name="q" value={data.q} />
	</div>
	<Button type="submit">Search</Button>
</form>
{#if data.q && data.results.length === 0}
	<P>No matches.</P>
{:else}
	<List>
		{#each data.results as result (`${result.spaceSlug}-${result.slug}`)}
			<Li>
				<a href={`/s/${result.spaceSlug}/${result.slug}`}>{result.title}</a>
				<P>{result.snippet}</P>
			</Li>
		{/each}
	</List>
{/if}
