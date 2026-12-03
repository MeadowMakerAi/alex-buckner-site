// POST a contact note from the site -> one new row in Supabase (public.site_contact_notes).
// The key used here can only ADD a row to that table: it cannot read, change or delete anything.
// Set in Vercel: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY. Email alerts: see notify() below.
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

  // The note is saved. Now tell Alex. A failed email never fails the visitor's send.
  await notify(note);
  return res.status(200).json({ ok: true });
}

// Email Alex about a new note through Resend (resend.com).
// Set in Vercel: RESEND_API_KEY, NOTIFY_TO (where the alert goes), NOTIFY_FROM (a sender on a domain verified in Resend).
// Hitting Reply in the alert writes straight back to the person who sent the note.
async function notify(note) {
  const key = process.env.RESEND_API_KEY, to = process.env.NOTIFY_TO;
  const from = process.env.NOTIFY_FROM || 'alexbuckner.com <notes@alexbuckner.com>';
  if (!key || !to) { console.warn('contact notify skipped: RESEND_API_KEY or NOTIFY_TO not set'); return; }
  const oneLine = (s) => s.replace(/[\r\n\t]+/g, ' ').trim();
  const subject = oneLine(`New note from ${note.name}${note.help ? ` · ${note.help}` : ''}`).slice(0, 150);
  const details = [
    `From: ${oneLine(note.name)} <${note.email}>`,
    note.company && `Company or website: ${note.company}`,
    note.help && `Where they want help: ${note.help}`,
    note.seconds_to_write && `Time spent writing: ${note.seconds_to_write} seconds`,
  ].filter(Boolean);
  const body = [note.what, '', ...details, '', 'Reply to this email to answer them directly.'].join('\n');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: to.split(',').map((s) => s.trim()).filter(Boolean), reply_to: note.email, subject, text: body }),
    });
    if (!r.ok) console.error('contact notify failed', r.status, (await r.text()).slice(0, 300));
  } catch (e) {
    console.error('contact notify error', String(e).slice(0, 300));
  } finally {
    clearTimeout(timer);
  }
}
