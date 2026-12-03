import { defineEnvVars } from '@sveltejs/kit/env';

const required = (name: string) => (value: string | undefined) => {
	if (!value) throw new Error(`${name} is not set`);
	return value;
};

const optional = (value: string | undefined) => value ?? '';

export const variables = defineEnvVars({
	DATABASE_URL: { schema: required('DATABASE_URL') },
	ORIGIN: { schema: required('ORIGIN') },
	BETTER_AUTH_SECRET: { schema: required('BETTER_AUTH_SECRET') },
	DISCORD_CLIENT_ID: { schema: optional },
	DISCORD_CLIENT_SECRET: { schema: optional },
	SMTP_HOST: { schema: optional },
	SMTP_PORT: { schema: optional },
	SMTP_USER: { schema: optional },
	SMTP_PASSWORD: { schema: optional },
	SMTP_FROM: { schema: optional },
	S3_BUCKET: { schema: optional },
	S3_REGION: { schema: optional },
	S3_ACCESS_KEY_ID: { schema: optional },
	S3_SECRET_ACCESS_KEY: { schema: optional },
	S3_ENDPOINT: { schema: optional }
});
