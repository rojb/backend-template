import { PinoLogger } from './PinoLogger';

export const createLogger = (context: string) => {
  return new PinoLogger(context);
};