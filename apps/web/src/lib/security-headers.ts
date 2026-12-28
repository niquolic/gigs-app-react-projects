/** Sent with every answer (next.config.ts). */
export const SECURITY_HEADERS = {
  // Browsers ignore it on http://localhost.
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
};

/**
 * What a page can load and run. A script needs the nonce of its page: text written by a member can never run, even if
 * it reached the page as HTML by mistake. The payment happens on the site of Stripe, so nothing of theirs is allowed.
 */
export function contentSecurityPolicy(nonce: string, development: boolean) {
  return Object.entries({
    "default-src": "'self'",
    // The development server reloads the code with eval.
    "script-src": `'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    // React writes the "style" attributes of the page in its HTML.
    "style-src": "'self' 'unsafe-inline'",
    // The image to share is drawn in the browser.
    "img-src": "'self' blob: data:",
    "connect-src": "'self'",
    "object-src": "'none'",
    "base-uri": "'none'",
    "form-action": "'self'",
    "frame-ancestors": "'none'",
  }).map((directive) => directive.join(" ")).join("; ");
}
