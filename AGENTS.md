# Repository Guidelines

Revisa siempre
Arquitectura: .agents/architecture.md
Desarrollo: .agents/develop.md

## Project Structure

RestaurantManager is a Next.js Pages Router application written in TypeScript. Page routes live in `src/pages/`, with server endpoints in `src/pages/api/`. Put shared React components in `src/components/` and keep feature-specific UI in the existing `src/views/` or `src/ui/` module. Look in `src/hooks/` for reusable state logic and `src/services/` for client-side API calls. Firebase setup lives in `firebase/config.ts`, database names in `models/names.ts`, and static assets in `public/`.

## Build and Development

Use Node.js 18.17 or newer and run `npm ci` to install dependencies. Husky hooks invoke Yarn, so make Yarn available when using the repository hooks.

- `npm run dev` starts the development server at `http://localhost:3000`.
- `npm run build` creates a production build. Run `npm start` to serve it locally.
- `npx tsc --noEmit` checks TypeScript. Use `npx eslint <files>` and `npx prettier --check <files>` on edited files.
- `npm run lint` invokes lint-staged and operates on staged changes.

## Coding Style

Follow Prettier and ESLint. Use two-space indentation, semicolons, single quotes for JSX attribute values, and trailing commas where supported. Use PascalCase for React components and `use`-prefixed camelCase for hooks. Follow adjacent filenames and split reusable types and interfaces into colocated `types.ts` and `interface.ts` files.

## Testing

Primero revisa: .agents/test.md

Jest runs in jsdom, and React Testing Library covers UI behavior. Mirror the source layout under `tests/src/` and name files `*.test.ts` or `*.test.tsx`. Use `npm test` for watch mode or `npm run test:ci -- --runInBand` for a single run. Mock Firebase in unit tests. Add regression coverage for changed behavior. Jest has no configured minimum coverage threshold.

## Commits and Pull Requests

Follow the short `feat:` and `fix:` subjects used in Git history. Use the pull request template to summarize changes, components added or changed, and required environment variables. Link the relevant issue when available, include screenshots for visible changes, and record unit and manual verification.
