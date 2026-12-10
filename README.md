<p align="center">
  <img src="https://github.com/user-attachments/assets/3cf6ef85-72aa-4de2-b4bf-3cadb920086d" width="96" height="96" alt="Floe" />
</p>

<h1 align="center">floe</h1>

<p align="center">
  A modern Next.js starter, without the setup.
</p>

## Getting started

```sh
pnpm create floe@latest my-app
cd my-app
pnpm dev
```

Requires Node.js 24+ and pnpm 11+.

Floe extends the official `create-next-app` with sensible defaults
for type safety, code quality, testing, and automation.

## What's included

- **Framework** — Next.js, React, TypeScript
- **Styling** — Tailwind CSS, shadcn
- **Code quality** — Oxlint, Oxfmt, Knip, CSpell
- **Testing** — Vitest, Testing Library
- **Environment** — T3 Env, Zod
- **Tooling** — pnpm, Lefthook, typed routes
- **Automation** — GitHub Actions, Renovate

## Development

```sh
pnpm install
pnpm test
```

Test the CLI locally:

```sh
pnpm build
pnpm link --global
floe test-app
```

## Publishing

```sh
pnpm release
```

Runs tests and rebuilds `dist/` before publishing.

## License

[MIT](LICENSE)
