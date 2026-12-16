// Puente de la agenda: reenvía las citas del sitio al CRM de Optilux (Hostinger).
// El sitio llama a /crm/agenda-publica.php (ver vercel.json), que llega aquí.
const CRM = 'https://optiluxboutiqueconsulting.com/crm/agenda-publica.php';

module.exports = async (req, res) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query || {})) q.set(k, Array.isArray(v) ? v[0] : v);
  const opt = {
    method: req.method === 'POST' ? 'POST' : 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': req.headers['user-agent'] || 'Optilux',
      'X-Forwarded-For': req.headers['x-forwarded-for'] || '',
    },
  };
  if (opt.method === 'POST') {
    opt.headers['Content-Type'] = req.headers['content-type'] || 'application/json';
    opt.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  }
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await fetch(CRM + '?' + q.toString(), opt);
    const text = await r.text();
    res.status(r.status).setHeader('Content-Type', 'application/json; charset=utf-8');
    res.send(text);
  } catch (e) {
    res.status(502).json({ ok: false, error: 'La agenda no responde' });
  }
};
