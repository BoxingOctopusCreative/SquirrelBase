import { describe, expect, it } from 'vitest';
import { resolveTheme } from './theme.ts';

describe('theme choice', () => {
	it('follows the device when nothing is saved', () => {
		expect(resolveTheme(null, false)).toBe('light');
		expect(resolveTheme(null, true)).toBe('dark');
	});

	it('keeps a saved choice over the device', () => {
		expect(resolveTheme('dark', false)).toBe('dark');
		expect(resolveTheme('light', true)).toBe('light');
	});
});
