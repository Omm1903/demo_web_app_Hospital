# Enclecta Healthcare Solutions interactive demo

A fictional, browser based demonstration of specialty focused hospital workflows. All records are synthetic. Do not enter real patient information.

## Run locally

```sh
npm ci
npm run dev
```

Open the local address printed by Next.js. The Gynaecology & Maternity, Dental, Orthopaedics and IVF & Fertility cards lead to separate interactive demos. Other specialties are marked Coming Soon.

## Verify

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

## Deploy to Vercel

Import this repository into Vercel, select the Next.js framework preset, and deploy with the default `npm run build` command. No environment variables are required. After deployment, open the specialty landing page and load `/demo/gynaecology-maternity` directly to verify refresh navigation.

The demo stores edits in each visitor's browser. The profile menu provides a confirmed Reset demo data action. Page metadata, `robots.txt`, and the `X-Robots-Tag` header request exclusion from search indexing. This is a public demo without production authentication or a shared database.
