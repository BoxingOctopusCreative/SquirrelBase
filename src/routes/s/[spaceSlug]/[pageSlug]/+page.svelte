<script lang="ts">
	import { Button, Heading } from 'flowbite-svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Heading tag="h1" class="mb-2 font-display">{data.missing ? 'Page not written yet' : data.page?.title}</Heading>
{#if data.missing}
	<p class="mb-4">This title is not in {data.space.name}.</p>
	{#if data.user}
		<Button href={`/s/${data.space.slug}/new?title=${encodeURIComponent(data.titleHint)}`}>Write it</Button>
	{/if}
{:else if data.page}
	<p class="mb-4 text-sm text-mist">Version {data.page.version}</p>
	{#if data.user}
		<Button href={`/s/${data.space.slug}/${data.page.slug}/edit`} class="mb-4">Edit</Button>
		<Button href={`/s/${data.space.slug}/${data.page.slug}/history`} color="light" class="mb-4">History</Button>
		<form method="POST" action="?/delete" class="mb-6">
			<Button type="submit" color="red">Delete</Button>
		</form>
	{/if}
	<article class="text-lichen">
		{@html data.html}
	</article>
{/if}
