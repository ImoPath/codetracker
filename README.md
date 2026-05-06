# CodeTracker

CodeTracker is a lightweight GitHub activity dashboard that shows progress across
repositories in one view.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add a GitHub Personal Access Token with repo read permissions:

```bash
# PowerShell (current session)
$env:GITHUB_TOKEN="ghp_your_token_here"
```

3. Start the app:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Current dashboard visuals

- KPI cards for repo count, commits in last 30 days, active repos, and average commits
- 14-day commit trend bar chart
- Top repositories by commit activity
- Repository health table (issues, stars, visibility, last push)

## Notes

- Data is fetched server-side from GitHub REST API and cached for 15 minutes.
- Very large accounts may hit API rate limits with this first MVP.

## Recommended next iterations

- Add pull request throughput (opened, merged, cycle time)
- Add contributor leaderboard and per-team filters
- Add issue resolution metrics and release cadence
- Add date range controls and richer charting
