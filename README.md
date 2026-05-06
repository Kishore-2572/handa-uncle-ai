# Receipt Parser

A full-stack web app that lets you upload a photo of a receipt and get back structured data — merchant, date, line items, and total. You review and correct the extracted data, then save it. Built with React + Vite on the frontend, Express + TypeScript on the backend, and OpenAI GPT-4o for the vision parsing.

## Setup

```bash
# Install dependencies
npm install

# Copy env file and add your OpenAI API key
cp .env.example .env
# Edit .env and set OPENAI_API_KEY=sk-...

# Start the app (frontend + backend)
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API calls to the Express backend on port 3001.

## Running Tests

```bash
npm test
```

---

## The Five Questions

### 1. What did you build?

A receipt parser web app. You upload a receipt photo, GPT-4o extracts structured data from it (merchant name, date, individually priced line items, subtotal, tax, total), and you see the results side-by-side with the original image. Every field is editable — you correct whatever the model got wrong, then save. Saved receipts persist in a JSON file and appear in a list view. If parsing fails entirely, there's a retry button and a manual-entry fallback so the user is never stuck.

### 2. What are the biggest tradeoffs you made, and why?

**JSON file storage instead of SQLite.** For a single-user local app, a JSON file is the simplest thing that works. There's no schema migration, no ORM, no connection pool — just `readFileSync` and `writeFileSync`. The tradeoff is that it won't scale to concurrent users or large datasets, but that's explicitly out of scope. If this were production, I'd swap to SQLite or Postgres in the storage service without touching any other code — the abstraction boundary is clean.

**All fields always editable (no "edit mode" toggle).** I chose to make every field an input from the start rather than displaying text with an "edit" button. The spec emphasizes that the correction UX is where the product lives. A mode toggle adds friction to the exact flow you want to be frictionless. The tradeoff is that it looks more like a form than a display — but for this use case, that's the right call. You're always reviewing and correcting, never just reading.

**Single retry on malformed LLM output, then manual fallback.** I retry once with a stricter prompt if the first response isn't valid JSON. If that also fails, I surface the error and let the user enter data manually. I didn't build exponential backoff or a queue — that's overengineering for a local tool. The manual-entry fallback means the user is never blocked, which matters more than making the LLM retry loop perfect.

### 3. Where did you use an LLM, and for what?

**Receipt parsing (GPT-4o vision API):** The core feature. I send the receipt image to GPT-4o with a system prompt that specifies the exact JSON schema, rules for what counts as a line item (products only, not subtotals/tax), and instructions to return `null` for fields it can't confidently read. Temperature is set to 0 for deterministic output.

**Claude Code for development:** Used Claude Code as an AI coding collaborator throughout. It helped with project scaffolding, component structure decisions, and generating boilerplate. I reviewed and iterated on every file — the judgment calls (what to include/exclude, how to handle error states, the correction UX design) are mine.

**Prompt engineering was done manually.** I wrote the system prompt and validation logic myself based on testing with real receipt images. The prompt explicitly tells the model to return only JSON, use null for uncertain fields, and separate line items from summary fields (subtotal/tax/total). The validation layer (`extractJson` + `validateParsedReceipt`) handles the model occasionally wrapping output in markdown code fences.

### 4. What would you do with another week?

**Receipt history with search and filtering.** Right now the saved receipts list is a flat feed. With more time I'd add date-range filtering, merchant search, and total-amount sorting — turning it into something actually useful for expense tracking.

**Image preprocessing and multi-receipt support.** Accept PDFs. Auto-crop and enhance images before sending to the LLM. Handle multi-page receipts by splitting pages and merging results.

**Confidence highlighting per field.** GPT-4o doesn't give per-field confidence scores, but I could run a second LLM call asking "which of these fields are you least sure about?" and highlight those in the UI. Or use a simpler heuristic — if a field is null or suspiciously formatted, flag it visually.

**Better test coverage.** Add integration tests that hit the actual API endpoints with mock images. Add frontend component tests for the correction flow. Set up CI to run tests on push.

**Receipt categories and analytics.** Auto-categorize line items (groceries, dining, transport) and show spending breakdowns. This turns a parser into a product.

### 5. What's one thing in this spec you'd push back on?

**The requirement to persist saved receipts without specifying what "view later" means.** The spec says "saved receipts persist somewhere" and "the user should be able to review and correct the extracted data, and save the corrected version." But it never says whether the user should be able to go back and edit a saved receipt, delete one, or export their data. In a real product, the save-and-review loop is the whole value proposition — you'd need to answer: Can I re-edit after saving? Can I compare the original extraction to my corrections? Can I undo a save? These decisions fundamentally shape the data model and UX. I'd want to nail this down before building, because retrofitting edit-after-save is messier than designing for it upfront.

For this submission, I went with save-once (no edit after save), which is the simplest correct behavior. But I'd push back on leaving this ambiguous in a real product spec.
