import { error } from '@sveltejs/kit';

export function notFound() {
	return error(404, 'Not found');
}
