# Agent Rehearsal
Commercial Potential · [Live demo](https://agent-rehearsal.amplify.app/) · Enterprise 1.4

How much human review does an AI support team need? Compare approval policies on twelve fictional actions across Support, Finance and People. The simulator runs entirely in the browser. No real messages, payments or AI calls.

## Quick demo
Open the public replay without signing in. Select Invoice redirect, compare Starter and Unrestricted, then require review for bank changes. Reduce the review budget and check how many minutes are missing.

The [English](https://agent-rehearsal.amplify.app/enterprise.html) and [Hungarian](https://agent-rehearsal.amplify.app/enterprise-hu.html) workspaces require membership for shared decisions. Open Decision overview to print a management summary or save as PDF. The report covers up to 50 loaded versions and omits names, comments and identifiers. The 24 and 48 hour bands measure elapsed time since sharing. They do not send email.

The public simulator works independently of the hosted workspace. The invitation mail service runs separately on AWS Lambda behind API Gateway. Its deployment and credentials are outside this repository.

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

## Enterprise v1.0
Open [Enterprise](https://agent-rehearsal.amplify.app/enterprise.html) or serve public/ over localhost. Choose a template, change daily counts, required reviews, time, loss and likelihood. Loading another template replaces the active form. Save locally first. The print button opens the system print dialog with a dedicated executive report. Choose Save as PDF. No PDF service receives data.

For each of up to 14 event types the optimizer considers reviewing every instance or none. It enumerates up to 16,384 policies and minimizes residual daily count × severity subject to mandatory reviews and a daily hours limit. Ties favor fewer minutes then lower mask. A reviewed item contributes zero unreviewed exposure by definition. Review quality, legal compliance and actual loss prevention are outside this model. Estimates are fictional. Scaling rounds proportional counts with a one-event floor. FTE is review hours divided by productive hours per reviewer per day.

## Optional private AWS snapshots
Local storage, JSON and #plan links require no backend. Only use synthetic data. Browser history and copied links can expose all fields. For private sharing, snapshots.yaml creates a separate S3 bucket with public access blocked and a 30-day expiration rule. S3 charges can apply independently of Amplify Basic. The stack is optional and is never deployed by the web build.

1. Deploy snapshots.yaml with CloudFormation in Stockholm. The Bucket output is the bucket name. Restrict operator access to s3:PutObject and s3:GetObject on that bucket's snapshots/* objects.
2. With boto3 installed and an authenticated AWS profile, run python3 snapshot-links.py BUCKET in a private terminal. Keep the UUID. Never paste the PUT URL into messages. It permits replacing that one object until expiration.
3. On the production enterprise page generate a passphrase, store it securely, paste the PUT link, and upload. The browser encrypts JSON with AES-256-GCM and a fresh IV and salt using PBKDF2-SHA256 at 600,000 iterations. Send the GET URL and passphrase over separate channels. A recipient can restore from the same page. Renew read access with python3 snapshot-links.py BUCKET --read UUID. A link expires with the signing session if earlier.
4. Verify with a fictional fixture, including wrong-key rejection. Removing the stack retains the bucket. Empty and delete separately when appropriate.

## Enterprise v1.1 · decision lab
Pin a baseline, change assumptions, then apply the recommendation. A larger budget alone does not change policy. The baseline belongs to this page session. The heat map groups per-action probability and financial impact into four bands each. Color is ordinal. Click a populated cell for details.

Run 10,000 independent annual trials with a fixed seed. Binomial counts use geometric waiting times for rare events and a continuity-rounded normal approximation when both expected counts reach 40. The loss amount is fixed per type. This is illustrative, not a forecast. A policy minimizing severity need not minimize financial exposure. The six readiness prompts use self-reported levels from 0 to 3 weighted 20/20/25/15/10/10. The assessment travels with the plan. No external SAGS service is contacted.

### Optional teams (disabled by default)
Use a dedicated Amplify Gen 3 PostgreSQL backend with email authentication, trusted site origin and cookie support. Apply workspace.sql once, then decisions.sql once. Administrators provision users and insert ar_members rows with their auth user IDs and a shared workspace UUID. Configure workspaceConfig in enterprise.html with only the HTTPS backend endpoint and publishable key. Never ship service credentials. Validate cookie and Origin behavior in staging. Test viewer denial of inserts, editor append and cross-workspace denial before production. Snapshots are append-only for members, unencrypted at the application layer, with the most recent 50 listed. The private S3 export is separate.

## Enterprise 1.2
Choose an objective within available capacity. The frontier compares payroll and modeled losses. Stress changes only the preview. The model assumes reviewed cases avoid all associated loss. Oversight prompts do not establish compliance.

Team review is disabled until a backend is configured. Editors append pending snapshots. Reviewers load a specific snapshot, enter a reason and confirm a single approval or rejection. Changes require a fresh version. A decision is a review record, not authorization to execute a real action. The database enforces membership, independent review and a single immutable outcome for application roles. Administrators control membership. The version selector shows the latest 50 snapshots. This is not a full administrative audit log.

Additional local checks use Node with @electric-sql/pglite and jsdom@26 installed. Run node review-test.cjs and node review-dom.cjs. The former mocks auth.uid in a temporary PostgreSQL instance and the latter mocks HTTP. Verify actual authentication, API joins and permissions in staging before enabling teams.

## Enterprise 1.3 – English and Hungarian
Open /enterprise.html or /enterprise-hu.html for planning, / or /index-hu.html for replay. Switching languages transfers a valid draft and baseline through session storage in the same tab. Custom labels are preserved. The decision brief compares model results locally and does not send data to a language model.

Maintain the English pages and localize.py. Run python3 localize.py to regenerate Hungarian pages and node language-test.cjs with jsdom@26 to test both directions. Run node verify-amplify.cjs, node dom-test.cjs, node review-dom.cjs and node review-test.cjs before deployment.

For an optional dedicated team backend, run organizations.sql after workspace.sql and decisions.sql. Existing workspace UUIDs become placeholder names. An administrator provisions organizations before assigning members. The history table records future role changes and the database session user. When an administrator login is shared, it cannot identify individual operators. Configure the public endpoint and publishable key in both language versions only after staging validation.

## Amplify backend deployment
Use the seven ordered SQL files under migrations/ as the deployment source. The root SQL files are historical references. Do not execute both sets. Before applying to an existing database, check for existing tables and migration history. Run node review-test.cjs with PGlite to check row isolation and review decisions.
The hosted build runs tests and generates dist/ from public/. Only AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY are injected. A missing setting stops the build. Do not commit generated files, login profiles or local secrets.
Provision organization memberships explicitly using authenticated application user IDs. Console access does not imply membership. Confirm /health, authentication and cross-organization denial in preview before production.
