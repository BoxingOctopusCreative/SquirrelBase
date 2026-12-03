import {
	BETTER_AUTH_SECRET,
	DISCORD_CLIENT_ID,
	DISCORD_CLIENT_SECRET,
	ORIGIN
} from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { username } from 'better-auth/plugins';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
import { sendResetLink } from '#lib/server/mail/send.ts';
import { usernamePattern } from '#lib/server/auth/identity.ts';

const usernameRule = (value: string) => usernamePattern.test(value);

export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg' }),
	emailAndPassword: {
		enabled: true,
		minPasswordLength: 12,
		resetPasswordTokenExpiresIn: 60 * 60,
		sendResetPassword: async ({ url, user }) => {
			await sendResetLink(url, user.email);
		}
	},
	session: {
		expiresIn: 60 * 60 * 24 * 30
	},
	account: {
		accountLinking: {
			enabled: true,
			disableImplicitLinking: true,
			allowDifferentEmails: true
		}
	},
	socialProviders:
		DISCORD_CLIENT_ID && DISCORD_CLIENT_SECRET
			? {
					discord: {
						clientId: DISCORD_CLIENT_ID,
						clientSecret: DISCORD_CLIENT_SECRET
					}
				}
			: undefined,
	plugins: [
		username({
			minUsernameLength: 3,
			maxUsernameLength: 32,
			usernameValidator: usernameRule,
			displayUsernameValidator: usernameRule,
			schema: {
				user: {
					fields: {
						displayUsername: 'username_display'
					}
				}
			}
		}),
		sveltekitCookies(getRequestEvent)
	]
});
