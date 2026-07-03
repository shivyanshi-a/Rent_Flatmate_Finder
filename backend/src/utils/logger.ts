import winston from "winston";
import { env } from "../config/env";

const base = winston.createLogger({
  level: env.LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "nestmate-api" },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          const rest = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
          return `${timestamp} ${level}: ${message}${rest}`;
        })
      )
    })
  ]
});

type Meta = Record<string, unknown>;

function log(level: string, metaOrMessage: Meta | string, maybeMessage?: string) {
  if (typeof metaOrMessage === "string") {
    base.log(level, metaOrMessage);
    return;
  }
  base.log(level, maybeMessage ?? "log", metaOrMessage);
}

export const logger = {
  info: (metaOrMessage: Meta | string, maybeMessage?: string) => log("info", metaOrMessage, maybeMessage),
  warn: (metaOrMessage: Meta | string, maybeMessage?: string) => log("warn", metaOrMessage, maybeMessage),
  error: (metaOrMessage: Meta | string, maybeMessage?: string) => log("error", metaOrMessage, maybeMessage),
  debug: (metaOrMessage: Meta | string, maybeMessage?: string) => log("debug", metaOrMessage, maybeMessage)
};
