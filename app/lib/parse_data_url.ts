/**
 * Read the contents of a `data:` URL that carries GeoJSON.
 *
 * Reading the hash or the query string already decodes the value once, so the
 * contents usually arrive as plain JSON. Parsing that with `new URL()` would cut
 * it off at the first `#` or `?`, and decoding it again would change or reject
 * any `%` in it.
 */
export function parseDataUrl(dataUrl: string): { type: string; text: string } {
  const comma = dataUrl.indexOf(',');
  if (!/^data:/i.test(dataUrl) || comma === -1) {
    throw new Error('Invalid data url');
  }

  const [type, encoding] = dataUrl.slice('data:'.length, comma).split(';', 2);
  const contents = dataUrl.slice(comma + 1);

  if (encoding === 'base64') return { type, text: atob(contents) };
  if (encoding !== undefined) throw new Error('Unknown encoding in data url');

  return {
    type,
    text: isJson(contents) ? contents : decodeURIComponent(contents)
  };
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
