import { describe, expect, it } from 'vitest';
import { parseDataUrl } from './parse_data_url';

const feature = (name: string) =>
  JSON.stringify(
    {
      type: 'Feature',
      properties: { name },
      geometry: { type: 'Point', coordinates: [0, 0] }
    },
    null,
    2
  );

const names = ['plain', '#000000', 'open?', '50% off', '100%25', 'a,b', '你好'];

describe('parseDataUrl', () => {
  it.each(names)('reads contents that are already decoded: %s', (name) => {
    expect(parseDataUrl(`data:application/json,${feature(name)}`)).toEqual({
      type: 'application/json',
      text: feature(name)
    });
  });

  it.each(names)('reads contents that are still encoded: %s', (name) => {
    const encoded = encodeURIComponent(feature(name));
    expect(parseDataUrl(`data:application/json,${encoded}`).text).toBe(
      feature(name)
    );
  });

  it('reads base64', () => {
    expect(
      parseDataUrl(`data:application/json;base64,${btoa('{"a":1}')}`)
    ).toEqual({ type: 'application/json', text: '{"a":1}' });
  });

  it('rejects an unknown encoding and a url without contents', () => {
    expect(() => parseDataUrl('data:application/json;utf8,{}')).toThrow(
      'Unknown encoding in data url'
    );
    expect(() => parseDataUrl('data:application/json')).toThrow(
      'Invalid data url'
    );
  });
});
