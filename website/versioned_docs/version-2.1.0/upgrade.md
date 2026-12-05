# Upgrade from 2.1.0

Install 2.1.1 if you use Next.js App Router or need TypeScript to resolve declarations through the ESM or CommonJS package exports.

```bash
npm install react-inline-markdown-editor@2.1.1
```

Keep the same component props. If your wrapper calls React hooks such as `useState` in the App Router, keep its own `"use client"` directive.
