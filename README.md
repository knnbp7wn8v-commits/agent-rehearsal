# Agent Rehearsal
Commercial Potential · [Live demo](https://agent-rehearsal.amplify.app/) · v0.5 source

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

## Amplify
The existing production app was created via ZIP. For v0.3 preview from the repository root with an authenticated Gen 3 CLI, verify the intended account using aws amplifygen3 app list and confirm the existing app using aws amplifygen3 app get --app agent-rehearsal. Then run aws amplifygen3 deploy --prebuilt public -e preview. Do not upload the repository as a hosting ZIP. See BUILD-EVIDENCE.md.

## v0.5 — Mandatory Approval Rules
Select Required beside any rule. Presets and recommendations preserve required checks. Unchecking Required leaves the ordinary rule selected until you change it. Reset clears requirements. The unrestricted chart remains a reference baseline. Mandatory review time is team-wide even when viewing one team. A case is counted once even if multiple rules match.

Try requiring supplier bank changes and attachments to unverified recipients. At four minutes each, these three reviews need 12 minutes. An eight-minute budget shows a four-minute gap and disables Apply. Raise the budget to 16 minutes and apply the suggestion to add employee records. Export includes requirements and team-wide mandatory time. HTTPS links preserve requirements in v2 fragments and accept previous v1 links. These controls simulate policy decisions and do not enforce permissions outside the demo.
