# Build & Break

Learn how a PC goes together by building one in 3D. Press the power button and it boots, beeps, smokes or explodes, with an explanation of why.

- **Build Lab** (`/build`): assemble a PC part by part and power it on.
- **Learn** (`/learn`): turn each component around in 3D, read what it does, take a quiz.
- **Fix-It** (`/fix`): diagnose broken PCs, laptops and printers.

Progress is saved in the browser (localStorage). There is no backend.

## Stack

Next.js (App Router), React Three Fiber, Zustand, Tailwind CSS, Framer Motion. The 3D parts are built in code from simple shapes (`src/components/three/models.tsx`); the boot rules are in `src/lib/sim.ts`.

## Run

```bash
npm install
npm run dev
```
