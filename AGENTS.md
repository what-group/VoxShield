<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## ui-sdk

ui-sdk (`@ui-sdk/react`, `@ui-sdk/core`) is installed in `packages/ui`.

- Before using ui-sdk, follow the `ui-sdk` skill if it is installed, and read `packages/ui/node_modules/@ui-sdk/react/docs/llms.txt`.
- To build a new component, also search `packages/ui/node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## VoxShield components

- The UI components live in `packages/ui/src/components/voxshield`, with shared speed and motion helpers in `packages/ui/src/lib/voxshield.tsx`. Import them as `@workspace/ui/components/voxshield/<name>`.
- They come from the Keyframery registry (https://keyframery.com/docs/components) and are renamed to VoxShield: the `keyframery` folder and `Keyframery` names become `voxshield` and `VoxShield`, and the `kf-` prefix on CSS variables, keyframes and data attributes becomes `vs-`.
- To add or update one, run `pnpm dlx shadcn@latest add @keyframery/<name> -c packages/ui`, then apply the same rename before committing. Nothing in the repo should be named Keyframery.
- Motion tokens (`--vs-speed`, `--vs-flourish`, `--ease-*`) are in `packages/ui/src/styles/globals.css`. Set `data-motion` on `<html>` or use `VoxShieldProvider` to pick a motion style.
- Reuse the shared helpers in `packages/ui/src/lib` instead of copying them into a component: `class-name` (`withClass`, `ClassName`), `icons` (`StrokeIcon` and shared icons), `styles` (repeated class strings), `roll` (rolling numbers) and `list-popup` (list popup styles). Registry components arrive with their own copies, so swap those for the shared ones and strip comments before committing.
- Menubar and context menu build on the parts in `menu.tsx` through `MenuContentDefaults`, and the date picker builds on the parts in `calendar.tsx`. Change those shared parts rather than adding copies.
