import net from 'node:net';
import tls from 'node:tls';
import { SMTP_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_USER } from '$app/env/private';

export async function sendResetLink(url: string, to: string): Promise<void> {
	if (!SMTP_HOST) {
		console.info(`Password reset link: ${url}`);
		return;
	}

	const from = SMTP_FROM || 'squirrelbase@localhost';
	const body = `From: ${from}\r\nTo: ${to}\r\nSubject: Reset your Squirrelbase password\r\n\r\nOpen this link within one hour:\r\n${url}\r\n`;
	await sendSmtp(from, to, body);
}

async function sendSmtp(from: string, to: string, message: string): Promise<void> {
	const port = Number(SMTP_PORT || '587');
	const secure = port === 465;
	const socket = secure
		? tls.connect({ host: SMTP_HOST, port })
		: net.connect({ host: SMTP_HOST, port });

	const lines: string[] = [];
	const read = () =>
		new Promise<string>((resolve, reject) => {
			const onData = (chunk: Buffer) => {
				lines.push(chunk.toString());
				const text = lines.join('');
				if (text.endsWith('\n')) {
					socket.off('data', onData);
					resolve(text);
				}
			};
			socket.on('data', onData);
			socket.once('error', reject);
		});

	const write = async (command: string) => {
		socket.write(`${command}\r\n`);
		return read();
	};

	await new Promise<void>((resolve, reject) => {
		socket.once('connect', () => resolve());
		socket.once('error', reject);
	});
	await read();
	await write('EHLO squirrelbase');
	if (SMTP_USER && SMTP_PASSWORD) {
		await write('AUTH LOGIN');
		await write(Buffer.from(SMTP_USER).toString('base64'));
		await write(Buffer.from(SMTP_PASSWORD).toString('base64'));
	}
	await write(`MAIL FROM:<${from}>`);
	await write(`RCPT TO:<${to}>`);
	await write('DATA');
	socket.write(`${message}\r\n.\r\n`);
	await read();
	await write('QUIT');
	socket.end();
}
