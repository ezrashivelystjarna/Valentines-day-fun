// Static files on Cloudflare ignore Range requests, and iPhones may refuse to play sound without them.
// This answers Range for the audio. Every other address goes straight to the static files.

// Returns { start, end }, null when the header should be ignored, or false when it can't be met.
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header || '').trim());
  if (!m || (!m[1] && !m[2])) return null;
  if (!m[1]) return Number(m[2]) > 0 ? { start: Math.max(0, size - Number(m[2])), end: size - 1 } : false;
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (m[2] && Number(m[2]) < start) return null;
  return start < size ? { start, end } : false;
}

export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const whole = new Request(request);
    whole.headers.delete('Range');
    const res = await env.ASSETS.fetch(whole);
    if (res.status !== 200) return res;
    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');
    if (!range || request.method !== 'GET') return new Response(res.body, { status: 200, headers });

    const body = await res.arrayBuffer();
    const ifRange = request.headers.get('If-Range');
    const part = ifRange && ifRange !== headers.get('ETag') ? null : parseRange(range, body.byteLength);
    if (part === null) return new Response(body, { status: 200, headers });
    if (part === false) {
      headers.set('Content-Range', `bytes */${body.byteLength}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${part.start}-${part.end}/${body.byteLength}`);
    headers.set('Content-Length', String(part.end - part.start + 1));
    return new Response(body.slice(part.start, part.end + 1), { status: 206, headers });
  },
};
