# Project Guidelines

## Package manager

This project uses **pnpm**. Always use `pnpm` for installs — never `npm install` or `yarn`.

```bash
pnpm install          # install deps
pnpm add <pkg>        # add a package
pnpm add -D <pkg>     # add a dev dependency
```

CI runs `pnpm install --frozen-lockfile`, so committing a `package-lock.json` or an out-of-date `pnpm-lock.yaml` will break the build.
