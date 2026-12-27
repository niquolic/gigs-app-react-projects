import type { Messages } from "./messages";
import { ApiError } from "./request";

/** Translated message of an error. The codes come from the backend and from our own server. */
export function errorMessage(cause: unknown, t: Messages): string {
  const code = cause instanceof ApiError ? cause.code : undefined;
  switch (code) {
    case "INVALID_CREDENTIALS": return t.invalidCredentials;
    case "SESSION_EXPIRED": return t.sessionExpired;
    case "SERVER_UNAVAILABLE": return t.serverUnavailable;
    case "LOGIN_TAKEN": return t.loginTaken;
    case "LOGIN_INVALID": return t.loginRules;
    case "WRONG_PASSWORD": return t.wrongPassword;
    case "TOO_MANY_ATTEMPTS": return t.tooManyAttempts;
    case "EMAIL_UNCHANGED": return t.emailUnchanged;
    case "EMAIL_TAKEN": return t.emailTaken;
    case "TOO_MANY_EMAILS": return t.tooManyEmails;
    case "EMAIL_NOT_SENT": return t.emailNotSent;
    case "INVALID_LINK": return t.invalidLink;
    default: return cause instanceof ApiError && cause.status === 400 ? t.invalidRequest : t.genericError;
  }
}
