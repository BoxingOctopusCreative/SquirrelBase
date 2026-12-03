import { count, eq, sql } from 'drizzle-orm';
import { APIError } from 'better-auth/api';
import { auth } from '#lib/server/auth/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { user, userSecurity } from '#lib/server/db/schema.ts';

let setupDone = false;

export async function setupRequired(): Promise<boolean> {
	if (setupDone) return false;
	const rows = await db.select({ value: count() }).from(user);
	const empty = Number(rows[0]?.value ?? 0) === 0;
	if (!empty) setupDone = true;
	return empty;
}

export async function createAdmin(input: { username: string; email: string; password: string }) {
	return db.transaction(async (tx) => {
		await tx.execute(sql`select pg_advisory_xact_lock(74821001)`);
		const existing = await tx.select({ id: user.id }).from(user).limit(1);
		if (existing.length > 0) {
			setupDone = true;
			return { created: false as const };
		}
		let createdId: string;
		try {
			const result = await auth.api.signUpEmail({
				body: {
					email: input.email,
					password: input.password,
					name: input.username,
					username: input.username,
					displayUsername: input.username
				}
			});
			createdId = result.user.id;
		} catch (error) {
			if (error instanceof APIError) {
				return { created: false as const, message: 'That email or username is already in use.' };
			}
			throw error;
		}
		await tx.insert(userSecurity).values({ userId: createdId, isAdmin: true });
		setupDone = true;
		return { created: true as const };
	});
}

export async function isAdmin(userId: string): Promise<boolean> {
	const rows = await db
		.select({ isAdmin: userSecurity.isAdmin })
		.from(userSecurity)
		.where(eq(userSecurity.userId, userId))
		.limit(1);
	return rows[0]?.isAdmin === true;
}
