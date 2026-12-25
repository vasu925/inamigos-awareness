# InAmigos Foundation Awareness Website

A responsive awareness website introducing InAmigos Foundation, its programmes, ways to volunteer, and official contact channels.

## Run locally
This is a lightweight static site with a Vercel serverless chat endpoint.

- Static pages: `index.html`, `privacy.html`, `terms.html`
- API endpoint: `api/chat.js`
- Runtime: Node.js on Vercel

Run locally with the Vercel CLI:
```bash
npm install
npx vercel dev
```

## Gemini assistant
Add `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables. Keep the key server-side. Never add it to frontend JavaScript or commit it to GitHub.

The assistant is restricted to public information about InAmigos Foundation. For applications, donations, or official commitments, it directs visitors to the foundation's official website.

## Sources
Website content is based on publicly available information from:
- https://www.inamigosfoundation.org.in/
- https://www.inamigosfoundation.org.in/about
- https://www.inamigosfoundation.org.in/causes
- https://www.inamigosfoundation.org.in/volunteer

This is an independent awareness project, not the foundation's official website.