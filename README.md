# floe

An opinionated Next.js starter generator built on the latest official
`create-next-app`.

## Usage

```bash
pnpm create floe@latest my-app
```

Without an explicit version:

```bash
pnpm create floe my-app
```

Or execute the npm package directly:

```bash
pnpm dlx create-floe@latest my-app
```

Or install it globally:

```bash
pnpm add --global create-floe
floe my-app
```

The generated project uses pnpm, TypeScript, the App Router, Tailwind CSS,
Turbopack, a clean `src/` starter, typed routes, Oxlint, Oxfmt, and Lefthook.

## Local development

Node.js 24 or newer and pnpm are required.

From this repository:

```bash
pnpm install
pnpm build
pnpm link --global
```

Then, from the directory where you want the test project:

```bash
floe test-app
cd test-app
pnpm check
pnpm build
```

Run the CLI repository tests with:

```bash
pnpm test
```
