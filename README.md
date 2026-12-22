# LostLink AI
[Try LostLink AI](https://lostlink-ai.lostlink-hub.workers.dev/) · ForgeHacks December 2026

Search campus lost-and-found reports in Arabic or English. Try “black headphones” or “سماعات سوداء” and compare the suggested matches. Results depend on active reports.

## Problem
Students often post lost items in crowded group chats, where messages are hard to discover, or ask around campus. LostLink lets finders create a structured report and lets owners search naturally in Arabic or English.

## Demo
1. Report an item with category, location, date, optional photo and consented WhatsApp number.
2. Search with a description, even a typo or a conflicting category.
3. Review ranked results and their match reasons, answer an optional ownership question, and open a prefilled WhatsApp message.
4. The finder independently verifies ownership and closes the report after return.

## Architecture
- **Frontend:** dependency-free HTML/CSS/JavaScript, bilingual RTL/LTR.
- **Backend:** A Cloudflare Worker serves the app and JSON API. Cloudflare D1 stores reports and optional photos. A random browser cookie identifies the browser that can close a report. Clearing cookies can remove this ability.
- **Contact:** Lists omit phone numbers. Anyone with a device cookie can request an active report’s number individually. The app does not verify student identity. Closing a report clears the number and removes access to the image.
- **AI/IR:** a small supervised multinomial Naive Bayes category classifier using word and character trigram features trained from curated Arabic/English examples and aliases. Explicit terms and edit-distance spelling correction are combined with model fallback, TF-IDF cosine text similarity, metadata and visual comparison using RGB histograms and spatial luminance. The photo matcher does not use a pretrained vision-language model and cannot prove object identity. No external AI API keys are required.
- **Privacy:** consented WhatsApp numbers, scoped contact endpoint, no stored ownership-check answers, no requested passwords or PINs, daily reporting limit. Verification is manual; this is not an anti-fraud guarantee.

## Run and test
Requires Node.js 24 for the local SQLite adapter.
```bash
npm test
npm run dev -- --port 4173
```
Open http://localhost:4173. Local preview uses in-memory SQLite. Restarting the server clears the data. Use fictional contact details for testing.

## Deploy your own copy

1. Run `npm run build`, then `npx wrangler@4 login`.
2. Run `npx wrangler@4 d1 create lostlink-db`.
3. Copy `wrangler.example.toml` to `wrangler.toml`. Insert the new database ID and choose a Worker name for your account.
4. Run `npx wrangler@4 d1 execute lostlink-db --remote --file=drizzle/0000_reports.sql`.
5. Run `npx wrangler@4 deploy`. Use the printed URL to test the deployment.

## Evaluation
The developer test suite validates shared creation/read, device cookie checks, contact privacy and owner-only closing. Controlled retrieval tests cover 10 hand-crafted cases including Arabic, English, spelling errors, wrong category and no-match cases. Four additional supervised-classifier examples were classified correctly in a small developer check. These are sanity checks, not population-level accuracy or independently collected benchmark results.

## Limitations
The lightweight text model has a small training corpus. Photo similarity compares visual features, not robust semantic image embeddings. Real-world validation with student volunteers and expanded datasets is needed. The finder ultimately checks ownership and arranges pickup safely. Public access and production moderation require further review.
