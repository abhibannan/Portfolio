# Achievements section (React + Kokonut UI)

Needs Node 20.19+ or 22.12+. In this folder:

    npm install react react-dom motion lucide-react clsx tailwind-merge
    npm install -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite typescript @types/react @types/react-dom
    npx shadcn@4.24.1 add @kokonutui/card-stack @kokonutui/marker-text
    npm run build

If shadcn asks to overwrite lib/utils.ts, answer no.

Then, in ../index.html, replace the achievements.js script tag with:

    <link rel="stylesheet" href="achievements-app/achievements.css">
    <script src="achievements-app/achievements.js" defer></script>
