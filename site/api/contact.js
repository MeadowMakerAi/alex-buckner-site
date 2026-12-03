// POST a contact note from the site -> one new row in Supabase (public.site_contact_notes).
// The key used here can only ADD a row to that table: it cannot read, change or delete anything.
// Set in Vercel: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY.
const HELP = ['', 'Joining your team', 'Part-time or a project', 'Investing or partnering', 'Something else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(v, max) {
  return typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'bad request' });

  // Spam traps: a hidden field people never see, and notes filled in faster than a person types.
  // Both get a normal-looking answer so automated senders learn nothing.
  const ms = Number(body.ms) || 0;
  if (text(body.website, 200) || (ms > 0 && ms < 2500)) return res.status(200).json({ ok: true });

  const note = {
    what: text(body.what, 2000),
    help: HELP.includes(body.help) ? body.help : '',
    name: text(body.name, 120),
    email: text(body.email, 254).toLowerCase(),
    company: text(body.company, 200),
    seconds_to_write: ms > 0 ? Math.min(86400, Math.round(ms / 1000)) : null,
  };
  if (note.what.length < 2 || !note.name || !EMAIL.test(note.email)) {
    return res.status(400).json({ error: 'missing fields' });
  }

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res.status(503).json({ error: 'not configured' });
  try {
    const r = await fetch(`${url}/rest/v1/site_contact_notes`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(note),
    });
    if (!r.ok) {
      console.error('contact store failed', r.status, (await r.text()).slice(0, 300));
      return res.status(502).json({ error: 'store failed' });
    }
  } catch (e) {
    console.error('contact store error', String(e).slice(0, 300));
    return res.status(502).json({ error: 'store failed' });
  }
  return res.status(200).json({ ok: true });
}
