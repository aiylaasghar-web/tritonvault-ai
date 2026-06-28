# TritonVault AI

A compliance/risk-analysis demo dashboard built with React + Tailwind CSS.

## Run it locally (optional — only if you want to preview before deploying)

```
npm install
npm run dev
```

## Deploy for free — no GitHub needed (fastest)

1. Run `npm install` then `npm run build`. This creates a `dist` folder.
2. Go to https://app.netlify.com/drop
3. Drag the `dist` folder onto the page.
4. Netlify gives you a live link instantly (e.g. `random-name-123.netlify.app`).
5. You can rename the link for free in Netlify's site settings.

## Deploy with GitHub (recommended — auto-updates every time you push code)

1. Push this folder to a new GitHub repository (see GitHub steps below).
2. Go to https://app.netlify.com or https://vercel.com and sign up with your GitHub account.
3. Click "New site from Git" (Netlify) or "Add New Project" (Vercel) and pick this repo.
4. Build settings (both auto-detect Vite, but in case it asks):
   - Build command: `npm run build`
   - Publish/output directory: `dist`
5. Click Deploy. You get a live link, and from now on every `git push` updates the live site automatically.
