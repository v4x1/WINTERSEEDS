/**
 * Tiny inline markup renderer for paragraphs in the story content module.
 * Supports **bold** and *italic*. No HTML is ever taken from the content
 * module — the output is always React nodes, never injected HTML.
 */
export function renderMarkup(text, keyPrefix = '') {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match;
  let i = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={`${keyPrefix}b${i}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={`${keyPrefix}i${i}`}>{token.slice(1, -1)}</em>);
    } else {
      parts.push(token);
    }
    i += 1;
    last = match.index + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
