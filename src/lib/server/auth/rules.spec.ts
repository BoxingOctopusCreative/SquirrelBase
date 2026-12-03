import { describe, expect, it } from 'vitest';
import { passwordAccepted, validUsername } from './identity.ts';
import { renderMarkdown } from '../render/markdown.ts';
import { sniffImage } from '../storage/image-type.ts';

describe('username and password', () => {
	it('accepts a normal username', () => {
		expect(validUsername('Ada-1')).toBe(true);
	});

	it('rejects a short name and spaces-only passwords', () => {
		expect(validUsername('ab')).toBe(false);
		expect(passwordAccepted('            ')).toBe(false);
		expect(passwordAccepted('correct horse')).toBe(true);
	});
});

describe('markdown', () => {
	it('keeps an https image and shows other addresses as text', () => {
		const html = renderMarkdown('![a](https://example.com/a.png)\n\n![b](javascript:alert(1))', 'welcome');
		expect(html).toContain('https://example.com/a.png');
		expect(html).not.toContain('<img src="javascript:');
	});

	it('turns a title link into a same-space link', () => {
		const html = renderMarkdown('See [[Home]]', 'welcome');
		expect(html).toContain('/s/welcome/home');
	});
});

describe('images', () => {
	it('refuses a file that is not an image', () => {
		expect(sniffImage(new Uint8Array([1, 2, 3, 4]))).toBeNull();
	});

	it('accepts a png signature', () => {
		const bytes = new Uint8Array(16);
		bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
		expect(sniffImage(bytes)).toBe('image/png');
	});
});
