<script lang="ts">
	import { Button, Heading, List, Li, P } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">Spaces</Heading>

{#if data.spaces.length === 0}
	<P>No spaces yet.</P>
	{#if !data.user}
		<Button href="/sign-in" class="mt-4">Sign in</Button>
	{/if}
{:else}
	<List>
		{#each data.spaces as space (space.id)}
			<Li><a href={`/s/${space.slug}`}>{space.name}</a></Li>
		{/each}
	</List>
{/if}
