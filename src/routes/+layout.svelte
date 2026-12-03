<script lang="ts">
	import { onMount } from 'svelte';
	import { Button, Navbar, NavBrand, NavLi, NavUl } from 'flowbite-svelte';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import type { LayoutProps } from './$types';
	import { applyTheme, readSavedTheme, resolveTheme, saveTheme, type ThemeChoice } from '#lib/theme.ts';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';

	let { data, children }: LayoutProps = $props();
	let mode = $state<ThemeChoice>('light');

	onMount(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const sync = () => {
			mode = resolveTheme(readSavedTheme(), media.matches);
			applyTheme(mode);
		};
		sync();
		media.addEventListener('change', sync);
		return () => media.removeEventListener('change', sync);
	});

	function toggleTheme() {
		const next: ThemeChoice = mode === 'dark' ? 'light' : 'dark';
		saveTheme(next);
		mode = next;
		applyTheme(next);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Squirrelbase</title>
</svelte:head>

<Navbar class="top-bar">
	<NavBrand href="/">Squirrelbase</NavBrand>
	<NavUl>
		<NavLi href="/search">Search</NavLi>
		{#if data.user}
			<NavLi href="/spaces/new">New space</NavLi>
			<NavLi href="/groups/new">New group</NavLi>
			<NavLi href="/account">Account</NavLi>
		{:else}
			<NavLi href="/sign-in">Sign in</NavLi>
		{/if}
	</NavUl>
	<Button
		type="button"
		color="alternative"
		aria-pressed={mode === 'dark'}
		aria-label={mode === 'dark' ? 'Dark mode' : 'Light mode'}
		class="border-primary-400! bg-nav! text-[#e7e2d6]!"
		onclick={toggleTheme}
	>
		{#if mode === 'dark'}
			<Moon size={20} aria-hidden="true" />
		{:else}
			<Sun size={20} aria-hidden="true" />
		{/if}
	</Button>
</Navbar>

<main class="mx-auto max-w-3xl px-4 py-8">
	{@render children()}
</main>
