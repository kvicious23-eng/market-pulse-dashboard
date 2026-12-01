const json = value => Response.json(value, {headers: {'Cache-Control': 'no-store'}});
const kst = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'});
const increment = 'INSERT INTO views (key, count) VALUES (?, 1) ON CONFLICT (key) DO UPDATE SET count = count + 1';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/catalog-views' && ['GET', 'POST'].includes(request.method)) {
      const day = kst.format(new Date());
      const keys = ['global', 'day:' + day, 'month:' + day.slice(0, 7)];
      try {
        if (request.method === 'POST') {
          if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return new Response(null, {status: 403});
          await env.VIEWS.batch(keys.map(key => env.VIEWS.prepare(increment).bind(key)));
        }
        const ids = Object.keys(destinations);
        const wanted = keys.concat(ids.map(id => 'model:' + id));
        // D1 limits the number of bound values per statement.
        const chunks = [];
        for (let i = 0; i < wanted.length; i += 90) {
          const chunk = wanted.slice(i, i + 90);
          chunks.push(env.VIEWS.prepare('SELECT key, count FROM views WHERE key IN (' + chunk.map(() => '?').join(',') + ')').bind(...chunk));
        }
        const results = await env.VIEWS.batch(chunks);
        const counts = new Map(results.flatMap(result => result.results).map(row => [row.key, row.count]));
        return json({version: revision, total: counts.get(keys[0]) ?? 0,
          today: counts.get(keys[1]) ?? 0, month: counts.get(keys[2]) ?? 0,
          models: Object.fromEntries(ids.map(id => [id, counts.get('model:' + id) ?? 0]))});
      } catch {
        return new Response(null, {status: 503, headers: {'Cache-Control': 'no-store'}});
      }
    }
    const match = /^\/go\/([a-f\d]{24})$/.exec(path);
    if (match && Object.hasOwn(destinations, match[1]) && ['GET', 'HEAD'].includes(request.method)) {
      if (request.method === 'GET' && !/prefetch|prerender/i.test(request.headers.get('Sec-Purpose') ?? '')) {
        try { await env.VIEWS.prepare(increment).bind('model:' + match[1]).run(); } catch {}
      }
      return new Response(null, {status: 302, headers: {Location: destinations[match[1]], 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'}});
    }
    if (path.startsWith('/go/') || path.startsWith('/api/')) return new Response(null, {status: 404});
    return env.ASSETS.fetch(request);
  },
};
