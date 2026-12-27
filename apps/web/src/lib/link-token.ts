/** The emails put the token after "#", so that it never reaches a server log. */
export const linkToken = () => window.location.hash.slice(1);
