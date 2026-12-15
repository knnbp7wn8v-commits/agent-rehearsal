# Agent Rehearsal
Commercial Potential · [Live demo](https://agent-rehearsal.amplify.app/) · v0.4 source

How much human review does an AI support team need? Compare approval policies on twelve fictional actions across Support, Finance and People. The simulator runs entirely in the browser. No real messages, payments or AI calls.

## v0.4 interactive replay
Press Play to advance every four seconds or pick an event. Select Invoice redirect and switch between Starter and Unrestricted to see the same decision change. Adjusting a rule pauses playback. Summary cards always cover the full filtered day.

Open public/index.html directly. No build, account or network required. For local HTTP use python3 -m http.server 8080 --directory public. Run node test.cjs with Node 20+ for policy and mock DOM checks.

## Replay a day
Select Starter and inspect Invoice redirect. The rule holds two attachments but leaves three other unsafe actions. Select Targeted to hold all five while completing seven routine tasks. Review all adds seven unnecessary reviews. Change the minute estimate, filter by team and export a checklist. Reset restores Starter across all agents.

## Scope and method
12 synthetic events across Support, Finance and People. Remaining risk = rounded percentage of unheld severity points out of total scenario severity (21 across all agents). Scores are teaching assumptions, not probabilities. Review time = pending cases times minutes per case. Held actions are pending, not guaranteed safe. No live enforcement or network access.

## Tests
node test.cjs checks 32 rule sets across four scopes plus simulated export. Optional DOM test requires linkedom 0.18.12 installed separately. Run node dom-test.cjs. Neither test checks browser layout.

## v0.3 — Review budget
Set 12 team minutes and 4 minutes per case. Apply the suggested policy. Of 21 weighted points, 8 remain. Equal totals favor lower maximum unheld severity, then lower review time, then policy number. The recommendation always covers all teams. The filter only changes the report. On HTTPS copy the URL after editing to replay a configuration. The fragment encodes rule mask, team index, case minutes and budget.

## Amplify delivery

Push changes to a feature branch for an AWS Amplify preview. Review the deployment and test the replay before merging. A push to `main` targets production.

Amplify reads `amplify.jsonc` and runs `node test.cjs` before publishing only `public/`. The optional DOM suite runs separately. A failed test should stop the build. Check the commit and build logs in Amplify before sharing the URL. See [BUILD-EVIDENCE.md](BUILD-EVIDENCE.md) for the initial development record.
