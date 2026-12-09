# AI Portfolio

A personal portfolio for an AI professional, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS 4**. Headings use Instrument Serif; text uses Geist.

Every piece of personal content lives in one file, `src/content/profile.ts`. Anything in `[square brackets]` is a placeholder. Nothing in this template is a real credential or achievement.

---

## 1. Folder structure

```
ai-portfolio/
├── public/
│   ├── images/              ← your photo and project screenshots go here
│   └── resume.pdf           ← PLACEHOLDER: replace with your real résumé
├── scripts/
│   └── check-placeholders.mjs   ← lists any [placeholder] left before you deploy
├── src/
│   ├── app/
│   │   ├── layout.tsx       ← fonts, SEO metadata, theme bootstrapping, skip link
│   │   ├── page.tsx         ← home page section order
│   │   ├── work/page.tsx    ← /work: every project, with filters
│   │   ├── work/[slug]/page.tsx ← one case-study page per project
│   │   ├── fonts/           ← Instrument Serif (OFL licence)
│   │   ├── apple-icon.tsx   ← iPhone home-screen icon
│   │   ├── globals.css      ← design tokens (colors) for light and dark themes
│   │   ├── opengraph-image.tsx  ← social share card generated at build time
│   │   ├── sitemap.ts / robots.ts
│   │   ├── icon.svg         ← favicon
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── navbar.tsx       ← sticky nav, active-section highlight, mobile menu
│   │   ├── hero.tsx         ← name, intro, CTAs, three hand-picked results (hero.highlights)
│   │   ├── about.tsx        ← bio, journey timeline, differentiators
│   │   ├── expertise.tsx    ← specializations + grouped skills
│   │   ├── projects.tsx     ← featured work (home) and the /work grid; featuredSlugs in profile.ts
│   │   ├── case-study.tsx   ← the case-study page layout
│   │   ├── experience.tsx   ← work history + education
│   │   ├── credentials.tsx  ← certifications + achievements
│   │   ├── resume.tsx       ← résumé download band
│   │   ├── contact.tsx      ← email (mailto + copy), GitHub, optional calendar
│   │   ├── footer.tsx, section.tsx, smart-link.tsx, icons.tsx, theme-toggle.tsx,
│   │   └── json-ld.tsx, motion-provider.tsx
│   ├── content/
│   │   └── profile.ts       ← ★ ALL YOUR CONTENT ★
│   └── lib/utils.ts
├── next.config.ts           ← security headers, optional static export
├── .env.example
└── package.json
```

## 2. Install and run

Requirements: Node.js 20.9 or newer (22 LTS recommended).

```bash
cd ai-portfolio
npm install
cp .env.example .env.local     # then set NEXT_PUBLIC_SITE_URL
npm run dev                    # http://localhost:3000
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run check:content` | Lists every placeholder still in `profile.ts` (exits 1 if any remain) |
| `npm run export` | Static export to `out/` for any static host |

## 3. Personalize it

1. **Content.** Open `src/content/profile.ts` and replace every `[placeholder]`. Delete entries you don't need (for example, a fourth project). Arrays can have any length.
2. **Photo.** Put a square image (at least 800×800) in `public/images/`, then set `photo: "/images/your-photo.jpg"`. With `photo: null`, a monogram built from `initials` is shown.
3. **Project screenshots (optional).** Add `image: "/images/project-1.png"` to a project (1600×1000 works well). Without one, the featured card shows a generated network graphic.
4. **Résumé.** Replace `public/resume.pdf` with your real file. Keep the name, or change `resume.href`.
5. **Links.** Placeholder or empty links never render as broken links. They show as "pending" with a dashed underline until you fill them in. An empty `demo: ""` hides that button.
6. **Colors.** Change `--accent` (and `--accent-soft`) in `src/app/globals.css` for both `:root` (light) and `.dark`. Keep text contrast at 4.5:1 or more.
7. **Section order.** Reorder or remove components in `src/app/page.tsx`, and update `navItems` in `navbar.tsx` to match.
8. **Check before deploying.** Run `npm run check:content` until it prints `✓ No placeholders left`.

### Writing tips for recruiters
- Lead every project and job with the outcome, then the method. Use real numbers only if you can explain how they were measured.
- Name the business impact (cost, time, revenue, risk), not just the model metric.
- Three to five strong projects beat ten thin ones.
- Keep the hero headline to one sentence about what you make possible.

## 4. Deploy on Vercel

1. Push the folder to a new GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository. Vercel detects Next.js; keep the defaults.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com`.
4. Click **Deploy**. Every push to `main` redeploys; pull requests get preview URLs.
5. **Custom domain:** Project → Settings → Domains → add your domain, then set the DNS records Vercel shows (an A record for the apex domain, a CNAME for `www`). HTTPS is automatic.
6. After the domain works, update `NEXT_PUBLIC_SITE_URL` and redeploy so canonical URLs, the sitemap and social cards use it.

Optional: turn on Vercel Web Analytics (Project → Analytics) to see visits without adding cookies.

## 5. Domain naming strategy

In order of preference:

1. **`firstnamelastname.com`**: the most credible and portable choice. It stays valid as your title changes.
2. **`firstnamelastname.ai`**: a strong signal for an AI career, but pricier (often $60–$90/yr) and tied to one field.
3. **`firstname.dev`** or **`firstnamelastname.dev`**: good for engineering-leaning profiles. `.dev` requires HTTPS, which Vercel provides.
4. If your name is taken: add a middle initial (`janemdoe.com`), or a short professional suffix (`janedoe.tech`, `janedoeai.com`). Avoid hyphens, numbers and trendy words that will date.

Also buy the `.com` if you pick another extension and redirect it, match the handle to your GitHub where possible, and turn on auto-renew and WHOIS privacy.

## 6. What's built in

- **Accessibility:** skip link, semantic landmarks and headings, keyboard-operable everything, visible focus rings, a real page per case study, `aria-current` on the active nav item, `aria-pressed` on filters, live region for "copied", and full support for *reduce motion* (scroll animations are turned off).
- **SEO:** title and description, Open Graph and Twitter cards, a generated social image, canonical URL, `sitemap.xml`, `robots.txt`, and schema.org `Person` JSON-LD.
- **Performance:** the page is statically prerendered; fonts are self-hosted (no third-party requests); `next/image` serves AVIF/WebP; the background canvas pauses off-screen.
- **Security:** no backend, no form, no third-party scripts; security headers (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy); external links use `rel="noopener noreferrer"`; JSON-LD is escaped.
- **Theming:** dark and light modes, defaulting to the visitor's system setting, remembered after a toggle, applied before paint (no flash).

## 7. Known limitations

- No contact form: contact is email (mailto + copy), GitHub and an optional calendar link. Adding a form needs a service such as Resend or Formspree plus spam protection.
- No Content-Security-Policy header yet, because the theme bootstrap is an inline script. Add a nonce-based CSP if your security review requires one.
- No blog or multi-page routes. The architecture supports adding them under `src/app/`.
