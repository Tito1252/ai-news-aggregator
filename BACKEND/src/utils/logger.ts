type LogFn = (message: string, meta?: unknown) => void;

function format(message: string, meta?: unknown): string {
	if (meta === undefined) return message;
	try {
		return `${message} ${JSON.stringify(meta)}`;
	} catch {
		return `${message} [meta unserializable]`;
	}
}

export const logger: { info: LogFn; warn: LogFn; error: LogFn } = {
	info: (message, meta) => console.log(`[INFO] ${format(message, meta)}`),
	warn: (message, meta) => console.warn(`[WARN] ${format(message, meta)}`),
	error: (message, meta) => console.error(`[ERROR] ${format(message, meta)}`)
};
