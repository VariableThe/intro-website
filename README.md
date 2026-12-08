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

## Music page data and Spotify

- **Free player:** set `SPOTIFY_EMBED_URL` to the public `https://open.spotify.com/playlist/…` or `https://open.spotify.com/track/…` you want visitors to see. Redeploy after changing this value. No developer account is needed for the embed; Spotify controls playback, and the site does not autoplay.
- **Optional public playback card:** if you already have Spotify Premium, create a Development Mode application and authorize only your account with the Authorization Code flow and the `user-read-currently-playing` and `user-read-recently-played` scopes. Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` as server-side hosting secrets. Do not add a `NEXT_PUBLIC_` prefix or commit credentials. Set `SPOTIFY_PUBLISH_PLAYBACK=true` only when you want the public site to display what you play or last played. The public endpoint returns only track title, artist and a Spotify link; visitors do not authenticate. To stop publishing, remove the flag, redeploy, and revoke access in [Spotify account apps](https://www.spotify.com/account/apps/). Keep Spotify attribution and track links intact.
- **Listening stats:** total plays and time are estimates from the historical exports. The Music page automatically reloads the entire aggregate every 20 minutes while visible. A new source snapshot must actually arrive before the numbers change; no Spotify playback metadata is used to derive stats. On a persistent host, set `APPLE_XML_PATH` and/or `SPOTIFY_EXPORT_DIR` to private files/directories outside the public tree and replace exports atomically. The Spotify directory uses the same export filenames as `public/music/spotify`. Do not publish a newer raw export in the repository or static tree. On serverless hosting, configure a persistent, private source/delivery workflow for newer exports rather than using the local upload form as permanent storage.

- **Measured vs. estimated:** the historic cross-library totals remain estimates. The Spotify export activity panel counts the dated stream rows in the current export and sums their recorded `msPlayed` (including partial streams), using India calendar dates. Its coverage dates describe the rows present, not a claim that the export contains every listen. Replace the cumulative export instead of appending overlapping copies. The page receives daily rollups, not raw event rows.

- Legacy exports already present in Git remain in repository history. The web app blocks direct downloads of those static music files; moving or removing repository copies is a separate cleanup.
