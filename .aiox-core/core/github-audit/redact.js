'use strict';

/**
 * Redaction invariants for audit artifacts (GHCLI-001b).
 *
 * The audit collector must never persist credential material. These helpers
 * are the last line of defense if an upstream payload carries a secret-like
 * field or a token-bearing URL (real case from the 2026-12-10 audit: a
 * webhook URL with a UUID token in its path).
 */

const SECRET_KEY_RE = /(secret|password|passwd|token|authorization|api[-_]?key|access[-_]?key|private[-_]?key)/i;
const UUID_SEGMENT_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LONG_TOKEN_SEGMENT_RE = /^[A-Za-z0-9_-]{32,}$/;

function isTokenLikeSegment(segment) {
  if (UUID_SEGMENT_RE.test(segment)) return true;
  if (!LONG_TOKEN_SEGMENT_RE.test(segment)) return false;
  // Require mixed character classes so plain long words/slugs survive.
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/].filter((re) => re.test(segment)).length;
  return classes >= 2;
}

/**
 * Redact token-like path segments in a URL, preserving scheme/host/shape.
 * Non-URL strings are returned unchanged.
 */
function redactUrl(value) {
  if (typeof value !== 'string' || !value) return value;
  try {
    const url = new URL(value);
    const segments = url.pathname.split('/').map((seg) => (isTokenLikeSegment(seg) ? '***REDACTED***' : seg));
    url.pathname = segments.join('/');
    for (const key of [...url.searchParams.keys()]) {
      if (SECRET_KEY_RE.test(key)) url.searchParams.set(key, '***REDACTED***');
    }
    return url.toString();
  } catch {
    return value;
  }
}

/**
 * Deep-redact a parsed payload: secret-like keys become '***REDACTED***',
 * string values that look like URLs get token-segment redaction.
 */
function redactDeep(node) {
  if (Array.isArray(node)) return node.map((item) => redactDeep(item));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [key, value] of Object.entries(node)) {
      out[key] = SECRET_KEY_RE.test(key) ? '***REDACTED***' : redactDeep(value);
    }
    return out;
  }
  if (typeof node === 'string' && /^https?:\/\//i.test(node)) return redactUrl(node);
  return node;
}

module.exports = { redactUrl, redactDeep, isTokenLikeSegment, SECRET_KEY_RE };
