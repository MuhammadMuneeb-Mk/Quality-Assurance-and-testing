type LogLevel = 'info' | 'warn' | 'error' | 'debug';

function timestamp(): string {
  return new Date().toISOString();
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
  const line = `[${timestamp()}] [${level.toUpperCase()}] [jira] ${message}`;
  const output = meta ? `${line} ${JSON.stringify(meta)}` : line;

  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(output);
  } else if (level === 'warn') {
    // eslint-disable-next-line no-console
    console.warn(output);
  } else {
    // eslint-disable-next-line no-console
    console.log(output);
  }
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>): void => write('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>): void => write('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>): void => write('error', message, meta),
  debug: (message: string, meta?: Record<string, unknown>): void => write('debug', message, meta),
};
