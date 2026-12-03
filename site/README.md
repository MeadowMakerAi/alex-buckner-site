# alexbuckner.com

This folder is the live site. Vercel serves it as is (project root directory: `site`).

- It is built, not hand-edited: the working copy with the saved versions lives elsewhere and
  `tools/build_live.py` writes the final page and only the files it uses into this folder.
- `api/contact.js` takes the contact note and adds it to the Supabase table `site_contact_notes`.
  It needs `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` set in the Vercel project.
- Visit counts come from Vercel Web Analytics (turn it on in the project's Analytics tab).

The older files at the top of this repository (index.html, about.html and the rest) are the
first draft and are not served.
