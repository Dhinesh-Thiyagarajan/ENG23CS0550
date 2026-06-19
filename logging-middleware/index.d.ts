/**
 * Sends a structured log entry to the evaluation service.
 *
 * @param stack   "frontend" | "backend"
 * @param level   "info" | "warning" | "error" | "fatal" | "debug"
 * @param pkg     Module or layer where the log originates (e.g. "api", "auth", "handler")
 * @param message Descriptive message about what happened
 */
export declare function Log(
  stack: string,
  level: string,
  pkg: string,
  message: string
): Promise<void>;
