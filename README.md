# NORTHBOUND (web)

Next.js 14 + Tailwind + Supabase (auth, Postgres, storage) + Firebase Cloud Messaging web push. Installable PWA.
Starts completely empty: no demo songs, musicians or announcements.

> This code has not been compiled or run by its author. Expect to fix small build/type errors on first `npm run build`.

## 1. Supabase
1. Create a project. **Authentication > Providers > Email**: turn OFF "Allow new users to sign up" (admin creates accounts).
2. **Authentication > URL Configuration**: Site URL = your deployed URL; add `https://YOUR-DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback`) to Redirect URLs.
3. SQL Editor: run `supabase/migrations/0001_schema.sql`, then `0002_web.sql`.
4. **Authentication > Users > Add user**: create YOURSELF (email + password, auto-confirm). Then run once:
   `select public.bootstrap_first_admin('you@example.com');`
   (works only while no admin exists)
5. Copy URL, anon key and service_role key (Project settings > API).
6. Free plan caps uploads at 50 MB; the app allows 100 MB audio, so raise the limit on a paid plan if needed.
   Optional: configure SMTP (Auth > SMTP) so password-reset emails are reliable.

## 2. Firebase (push)
1. Create a Firebase project, add a **Web app**, copy its config into the `NEXT_PUBLIC_FIREBASE_*` vars.
2. Project settings > Cloud Messaging > **Web Push certificates** > generate key pair -> `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
3. Project settings > Service accounts > Generate new private key. Paste the JSON, minified onto ONE line, into `FIREBASE_SERVICE_ACCOUNT`.
   (Keep this server-only. Never prefix it with NEXT_PUBLIC_.)

## 3. Run locally
```
cp .env.example .env.local   # fill in values
npm install
npm run dev
```
Push needs HTTPS except on localhost.

## 4. Deploy (Vercel)
1. Push this folder to a GitHub repo, import it in Vercel.
2. Add every variable from `.env.example` in Project > Settings > Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
3. Deploy, then update the Supabase Site URL / redirect URLs to the final domain.

## 5. First-run test checklist
- Sign in as admin > Admin > Musicians: create a musician with an instrument.
- Sign in as that musician on another browser/phone > Settings > Turn on notifications.
- As admin: Add song > upload cover, audio, and a PDF for that instrument > confirm the musician gets a push; a PDF for a different instrument must NOT appear for them.
- Musician: play audio, preview/download a PDF, "Save offline", turn on airplane mode, open Settings > Offline files.
- Announcements: publish + pin, confirm push; send a custom notification; check history counts.

## Notes and limits
- iPhone/iPad: web push only works after Add to Home Screen (iOS 16.4+), then open from the icon.
- Offline: PDFs saved to the browser Cache Storage; audio is streamed (not saved offline).
- Lock-screen controls for audio use the Media Session API where the browser supports it; background playback depends on the browser.
- Security: admin checks are enforced in Postgres (RLS), in storage policies, and server-side in API routes, not just by hiding buttons.
- Notification de-duplication is by `dedupe_key` in the database.
