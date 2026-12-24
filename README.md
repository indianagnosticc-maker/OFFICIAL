# Nyktara

Nyktara is a mobile-first chat app for the web. Make an account, pick a
username, and start talking — one-to-one chats, groups, and community rooms,
all from the browser. No install needed.

**Live:** https://site.nyktara.workers.dev

## Features

- **Accounts your way** — sign up with email, continue with Google, or jump
  straight in as a guest and set up your profile later.
- **Usernames & profiles** — every person gets a unique @username, a profile
  card with cover photo, country and join date, and a shareable profile link.
- **One-to-one chat** — real-time messaging with typing indicators, online
  status and message timestamps.
- **Groups** — create a group, add people, and chat together.
- **Rooms** — community channels like Updates, BoBo and Fox that anyone can
  follow.
- **BoBo** — Nyktara's own AI companion, always around for a chat when your
  friends are offline.
- **Search** — find people and groups by username.
- **Make it yours** — preset avatars, themes, and a settings drawer with
  privacy and notification controls.
- **Admin panel** — a private dashboard for user stats, feedback and reviews.

## Tech stack

- Vanilla HTML, CSS and JavaScript — no framework, no build step.
- [Firebase](https://firebase.google.com) Auth and Firestore for accounts,
  profiles and messages.
- [Cloudflare Workers](https://workers.cloudflare.com) for hosting and the
  small API behind BoBo.
- [Groq](https://groq.com) for BoBo's replies.

## Project structure

```
public/
  index.html      chat app shell
  login.html      login & signup
  admin.html      admin dashboard
  css/            styles, split by screen and component
  js/             app logic, split by feature
  flags/          country flag icons
src/
  worker.js       Cloudflare Worker: routing + static assets
  yuki.js         BoBo's API endpoint
wrangler.jsonc    Worker configuration
```

## Running locally

You need [Wrangler](https://developers.cloudflare.com/workers/wrangler/),
Cloudflare's CLI:

```bash
npx wrangler dev
```

Then open the local URL Wrangler prints. Opening the HTML files directly
won't work — the app expects the Worker's routes (`/chat`, `/login`, `/u/...`).

BoBo needs a Groq API key. Put it in a `.dev.vars` file in the project root
(it's git-ignored):

```
GROQ_API_KEY=your-key-here
```

## Deploying

```bash
npx wrangler deploy
```

Set `GROQ_API_KEY` as a Worker secret in production:

```bash
npx wrangler secret put GROQ_API_KEY
```

## Notes

Nyktara is designed phone-first. It works on desktop too, but the layout,
navigation and gestures are made for a mobile screen.

Built by [Yuki,Shiv,Abhi](https://github.com/indianagnosticc-maker).
