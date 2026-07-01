const TAGS_TO_REMOVE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const EVENT_HANDLERS = /\s*on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_ATTRS = /\s*(javascript|vbscript|data)\s*:/gi;

export function sanitizeHtml(html: string): string {
  return html
    .replace(TAGS_TO_REMOVE, '')
    .replace(EVENT_HANDLERS, '')
    .replace(DANGEROUS_ATTRS, ' data-removed:');
}
