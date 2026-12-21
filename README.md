# FLOW-MATE — Your Automation Partner

React + Vite frontend with an Express backend that proxies requests to Make.com webhooks.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment template and fill in values:

   ```bash
   cp .env.example .env
   ```

   Required for real automations: `MAKE_WEBHOOK_COMMUNICATION`, `MAKE_WEBHOOK_AI`, `MAKE_WEBHOOK_DATA` (your Make.com custom webhook URLs). Optional: `MAKE_API_KEY`, `WEBHOOK_SHARED_SECRET`.

3. Run in development (client on 5173, server on 3001):

   ```bash
   npm run dev
   ```

4. Production build and run:

   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Make.com scenarios

Create three scenarios, each starting with a **Custom Webhook** trigger:

- Communication Automation: handle `type: contact` and `type: auto_reply`. Send email notifications (Gmail/Email) and optionally a confirmation email. Return JSON via a Webhook Response module.
- AI Automation: handle `operation: summarize|write|improve`. Call the Gemini API and return the generated text.
- Data & Productivity Automation: handle `type: sheets|task|data_process`. Create Google Sheets rows, send task notifications, process records. Return status JSON.

Keep webhook URLs and keys server-side only. Configure Google Sheets, Gmail and Gemini connections inside Make.com.
