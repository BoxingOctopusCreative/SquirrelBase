export const themeKey = 'squirrelbase-theme';

export type ThemeChoice = 'light' | 'dark';

export function resolveTheme(saved: string | null, deviceDark: boolean): ThemeChoice {
	if (saved === 'light' || saved === 'dark') return saved;
	return deviceDark ? 'dark' : 'light';
}

export function readSavedTheme(): ThemeChoice | null {
	if (typeof localStorage === 'undefined') return null;
	const saved = localStorage.getItem(themeKey);
	return saved === 'light' || saved === 'dark' ? saved : null;
}

export function saveTheme(choice: ThemeChoice): void {
	localStorage.setItem(themeKey, choice);
}

export function applyTheme(choice: ThemeChoice): void {
	document.documentElement.classList.toggle('dark', choice === 'dark');
	document.documentElement.style.colorScheme = choice;
}
