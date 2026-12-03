<script lang="ts">
	import { Button, Heading, List, Li, P } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-4">{data.space.name}</Heading>
{#if data.user}
	<Button href={`/s/${data.space.slug}/new`} class="mb-4">New page</Button>
{/if}
{#if data.pages.length === 0}
	<P>This space has no pages.</P>
{:else}
	<List>
		{#each data.pages as item (item.id)}
			<Li><a href={`/s/${data.space.slug}/${item.slug}`}>{item.title}</a></Li>
		{/each}
	</List>
{/if}
