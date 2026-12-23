# Hugo Mendes portfolio

A static site in TypeScript, built with [Vite](https://vite.dev). No framework, and nothing runs on a server.

```sh
npm install
npm run dev      # work on it locally
npm run check    # types, plus tests for missing texts and files
npm run build    # writes the site to dist/
```

## Changing things

- **Text:** `src/translations.ts`, in English and European Portuguese. The build fails if a text is missing in Portuguese.
- **Photos and reels:** put files in `public/media/` and list them in `src/media.ts`. Reel view counts are there too. Every video needs a `.jpg` cover with the same name.
- **Brand videos and brand names:** `index.html`.
- **Dot pictures:** `src/drawings.ts` holds the drawings, and `src/crowd.ts` moves the dots.

## Going live

Every push to `main` is checked and built. To publish:

1. In Settings > Pages, set the source to **GitHub Actions**. A private repo needs a paid GitHub plan.
2. Run the "Check and deploy" workflow, or push to `main`.
3. Add the domain under Settings > Pages > Custom domain, and point its DNS at GitHub. No `CNAME` file is needed.

Fonts: Anybody and Familjen Grotesk, both under the SIL Open Font License.
