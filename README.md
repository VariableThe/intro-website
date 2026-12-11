This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 3D portfolio index

The homepage is a continuous scroll-driven WebGL scene. Its opening sculpture reconstructs the existing favicon geometry (slash, ring and fine outline); the shot moves past it into five chapters. The existing routes remain accessible through real links and keep their app functionality. The palette carries through the dark theme on secondary pages.

- Camera poses live in `src/components/portfolio/camera-path.ts`; geometry, lighting, and the animation lifecycle live in `scene-engine.ts`.
- HTML content always renders independently of WebGL. Reduced motion, missing WebGL, or a lost context uses the static logo and chapter layout. No camera or microphone permissions are used by the portfolio homepage. The dot-matrix mirror remains under Fun.
- Check with `node --test tests/portfolio-camera.test.mjs`, `npx tsc --noEmit`, `npx eslint src/app/page.tsx src/components/portfolio`, and `npm run build`. Test direct section links, browser back/forward, touch scrolling, and reduced motion before publishing.
