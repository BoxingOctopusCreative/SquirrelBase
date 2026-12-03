import { Marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { slugify } from '#lib/server/slug.ts';

const marked = new Marked({ gfm: true });

export function renderMarkdown(source: string, spaceSlug = ''): string {
	const linked = source.replace(/\[\[([^\]\n]+)\]\]/g, (_match, title: string) => {
		const label = title.trim();
		const href = `/s/${encodeURIComponent(spaceSlug)}/${encodeURIComponent(slugify(label))}`;
		return `[${label}](${href})`;
	});
	const withoutRawHtml = linked.replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const html = marked.parse(withoutRawHtml, { async: false }) as string;
	return sanitizeHtml(html, {
		allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'span'],
		allowedAttributes: {
			a: ['href'],
			img: ['src', 'alt'],
			code: ['class']
		},
		allowedSchemes: ['http', 'https'],
		transformTags: {
			img: (_tagName, attribs): sanitizeHtml.Tag => {
				const src = attribs.src ?? '';
				const allowed =
					src.startsWith('/s/') || src.startsWith('http://') || src.startsWith('https://');
				if (!allowed) return { tagName: 'span', attribs: {}, text: src };
				return { tagName: 'img', attribs: { src, alt: attribs.alt ?? '' } };
			},
			a: (tagName, attribs): sanitizeHtml.Tag => {
				const href = attribs.href ?? '';
				if (!href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('/')) {
					return { tagName: 'span', attribs: {}, text: href };
				}
				return { tagName, attribs: { href } };
			}
		}
	});
}
