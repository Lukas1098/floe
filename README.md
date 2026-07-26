# floe

> A modern Next.js starter, without the setup.

```sh
pnpm create floe@latest my-app
cd my-app
pnpm dev
```

Floe starts with the latest official `create-next-app` and adds sensible
defaults for type safety, code quality, testing, and automation.

Requires Node.js 24+ and pnpm 11+.

## What you get

| Area        | Included                                                        |
| ----------- | --------------------------------------------------------------- |
| App         | Next.js App Router, React, TypeScript, Tailwind CSS, shadcn     |
| Quality     | Oxlint, Oxfmt, Knip, CSpell                                    |
| Testing     | Vitest, Testing Library                                         |
| Environment | T3 Env, Zod                                                     |
| Workflow    | pnpm, Lefthook, typed routes, GitHub Actions, Renovate          |

## Development

```sh
pnpm install
pnpm test
```

To try the CLI locally:

```sh
pnpm build
pnpm link --global
floe test-app
```

## Publishing

```sh
pnpm release
```

This runs the test suite and rebuilds `dist/` before publishing.

## License

[MIT](LICENSE)
