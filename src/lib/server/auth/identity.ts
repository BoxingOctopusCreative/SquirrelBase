export const usernamePattern = /^[A-Za-z][A-Za-z0-9-]{2,31}$/;

export const failureMessage = 'Email, username, or password is incorrect.';
export const cancelledMessage = 'Sign-in was cancelled.';
export const resetSentMessage = 'If that email can reset a password, a link is on its way.';

export function validUsername(value: string): boolean {
	return usernamePattern.test(value);
}

export function passwordAccepted(value: string): boolean {
	return value.length >= 12 && value.trim().length > 0;
}

export function authorName(user: { name: string } & Record<string, unknown>): string {
	const display = user.username_display;
	const username = user.username;
	if (typeof display === 'string' && display) return display;
	if (typeof username === 'string' && username) return username;
	return user.name;
}

export function looksLikeEmail(value: string): boolean {
	return value.includes('@');
}
