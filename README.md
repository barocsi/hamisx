# HAMIS-X

**Fight ballot photo fraud with a simple app.**

[hamisx.com](https://hamisx.com)

## The Story

On 23 February 2026, news broke that certain companies in Hungary were pressuring employees to photograph their ballots as proof they voted for FIDESZ. By noon that day, [hamisx.com](https://hamisx.com) was live.

HAMIS-X does one thing: it lets you place a realistic fake X on a photo of your ballot — so anyone trying to coerce your vote can't tell the difference.

The reception was massive. Nearly every major Hungarian social media account and influencer referenced the app (search "hamisx" on Google). About 40,000 users tried it, and on election day (12 April 2026) around 4,000 citizens actually used it. In many regions, a couple hundred votes decided mandates.

The real impact wasn't just the numbers — it was the uncertainty. Once vote fraudsters knew photos could be faked, the entire coercion method became unreliable. The message was simple: **this method doesn't work anymore.**

## What It Does

- Opens your phone camera instantly
- Shows a magnified preview so you can position precisely
- Generates a realistic, randomized hand-drawn X mark
- Projects the X onto your ballot photo with adjustable size, thickness, randomness, and contrast
- Saves the result to your device

## Tech Stack

- React 19 + TypeScript + Vite + Tailwind CSS
- PWA support (works offline)
- Deployed on AWS Amplify with Cloudflare
- Built with [Claude Code](https://claude.ai/code)

## Getting Started

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

## License

Open source. Use it wherever democracy needs defending.
