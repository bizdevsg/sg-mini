<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Animasi UI

Elemen yang muncul atau hilang (modal, dropdown, menu collapse/accordion, drawer) harus beranimasi halus, baik saat dibuka maupun ditutup.

- Durasi 200–300ms, easing `ease-out`.
- Modal: fade + sedikit naik dan membesar, backdrop ikut fade. Di client-area pakai utilitas yang sudah ada: class `animated-dialog` untuk `<dialog>`, atau `useModalPresence` + `getModalAnimationClasses` untuk modal berbasis `div`.
- `<details>`: pakai class `animated-details`.
- Menu collapse: animasikan tinggi dengan `grid-rows-[0fr]` → `grid-rows-[1fr]`, isi dibungkus `overflow-hidden`. Saat tertutup, isinya tidak boleh bisa difokus (pakai `inert`).
- Cukup CSS/Tailwind, jangan tambah library animasi hanya untuk ini.
- Selalu hormati `motion-reduce:transition-none`.
- Contoh modal: `apps/client-area/src/components/molecules/ClientAreaReferralTableToolbar.tsx`.
