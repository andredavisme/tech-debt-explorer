# Technical Debt Explorer

An interactive web app presenting long-form reflection questions about technical debt in business applications (CRM, ERP, and beyond). Salesforce is used as a familiar example.

## Features
- Questions presented in random order per session
- Long-form answer submission with a prompt to explore each question fully
- Username + password session system (client-side)
- Skip and return to questions within a session
- Public answer board: all answers organized by question, usernames hidden, collapsible per question
- Export answers to CSV

## Hosting
Hosted on GitHub Pages. Visit the live app at:
`https://andredavisme.github.io/tech-debt-explorer/`

## Data
All data is stored in `localStorage` in the browser. No server or database required.

## Questions
35 questions covering:
- Expectation gaps between vendors, buyers, and users
- Small-team realities and survivable governance
- Preventing debt before and during implementation
- Measuring and tracking debt growth
- Defining success in constrained environments
- Data quality, adoption, refactoring, AI, and governance models
