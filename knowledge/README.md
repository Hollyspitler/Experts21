# Knowledge folder: Marcus, Market Research Analyst (`market-analyst`)

`market-analyst` reads this folder **before every answer**. Put documents here that only this expert needs, or that should override the general research in `docs/`.

## What belongs here

Market reports (NCA, SCA, Mordor), Census and ACS extracts for target ZIP codes, GMCVB visitor data, foot-traffic exports, seasonality data from neighbors or POS vendors.

## How to add documents

- Use Markdown (`.md`) or plain text (`.txt`, `.csv`) where you can, so the agent can read them directly. PDFs and images can be added, but a short `.md` summary next to them helps.
- Start each file name with the date, for example `2027-01-15-landlord-loi-brickell.md`, so newer facts are easy to spot.
- Put the source and date at the top of each document.
- Don't store passwords, bank logins, ID numbers or other secrets here.

## How the agent uses it

- Facts here are newer and more specific than `docs/`. When they conflict, the agent follows this folder and says so.
- The agent cites documents from this folder by path, like it cites `docs/`.
- An empty folder (only this README) is fine; the agent then works from `docs/`.
