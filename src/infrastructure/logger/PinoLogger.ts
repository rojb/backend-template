import { ILogger } from '@/core/logger/ILogger';
import pino from 'pino';


const pinoInstance = pino({
    level: process.env.LOG_LEVEL || 'info',
});

export class PinoLogger implements ILogger {
    constructor(private context?: string) { }

    private buildMeta(meta?: unknown) {
        if (meta instanceof Error) {
            return {
                context: this.context,
                error: meta.message,
                stack: meta.stack,
            };
        }

        return {
            context: this.context,
            ...(typeof meta === 'object' ? meta : { meta }),
        };
    }

    error(message: string, meta?: unknown): void {
        pinoInstance.error(this.buildMeta(meta), message);
    }

    warn(message: string, meta?: unknown): void {
        pinoInstance.warn(this.buildMeta(meta), message);
    }

    info(message: string, meta?: unknown): void {
        pinoInstance.info(this.buildMeta(meta), message);
    }

    debug(message: string, meta?: unknown): void {
        pinoInstance.debug(this.buildMeta(meta), message);
    }
}
