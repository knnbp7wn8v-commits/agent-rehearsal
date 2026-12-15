# Agent Rehearsal v0.4 | Amplify build evidence | 15 December 2026

[Live demo](https://agent-rehearsal.amplify.app/) · [Application source](https://github.com/knnbp7wn8v-commits/agent-rehearsal/commit/1f082fe57cbfae323ef68e81b5e9feacc1b281b0)

## Installation and provenance

I used the [local skill installation method](https://github.com/aws/agent-toolkit-for-aws/blob/main/skills/README.md) for the [AWS Amplify skill, metadata version 3](https://github.com/aws/agent-toolkit-for-aws/tree/417c8c2819a906255211f65317a225418c7c700f/skills/core-skills/aws-amplify). The original project copy was installed during v0.3. For this verification I staged and reinstalled that pinned copy in `.agents/skills/aws-amplify/`, retaining the original outside the skills directory. I checked the entry point against AWS GitHub (blob 23b005773deeeb1f9aa28e418687003275ea2734) and all 99 files against the original manifest below before and after installation. No global toolkit CLI or MCP service was installed.

## How the skill changed the build checks

The simulator needs a test step even though the site needs no compilation. I used the plain HTML guidance in references/getting-started.md and the deploy fields in references/core-app.md to write [verify-amplify.cjs](verify-amplify.cjs). It checks that Amplify skips dependency installation, runs the policy tests and publishes only public/index.html. A misplaced file in public now fails this local check. The manifest, toolkit and test source stay outside the published directory.

The production deployment fxmo1e2pik predates this local verification. The new verifier is a local preflight and does not change the deployed app or CI command.

## Reproduce from the repository root

Run `node verify-amplify.cjs` for the application checks alone. To reproduce the installation check in a clean checkout with Git and Node.js available, run the following. The destination must be absent.

```sh
set -e
source_dir=$(mktemp -d)
git clone https://github.com/aws/agent-toolkit-for-aws.git "$source_dir"
git -C "$source_dir" checkout --detach 417c8c2819a906255211f65317a225418c7c700f
mkdir -p .agents/skills
test ! -e .agents/skills/aws-amplify
cp -R "$source_dir/skills/core-skills/aws-amplify" .agents/skills/
node verify-amplify.cjs .agents/skills/aws-amplify
```

### Recorded local output

```text
v24.14.0
aws-amplify: 99/99 Git blobs match the recorded manifest
Amplify output: public/index.html only
32 policies × 4 scopes passed
Control and export mocks passed
360 budget checks passed
URL state and invalid input fallback passed
1a9ed03ffae082d1ac58086d25cf17f3d65f0056eaf067818eb4131a83efb422  public/index.html

```

---

# Agent Rehearsal · 2026-12-15 · v0.3
The earlier production release v0.2 used a manual ZIP upload. This record only covers subsequent local development. No CLI installation or cloud deployment of v0.3 is claimed.

## Project-local AWS Toolkit installation
Source https://github.com/aws/agent-toolkit-for-aws/tree/417c8c2819a906255211f65317a225418c7c700f/skills/core-skills/aws-amplify
The GitHub connector retrieved the pinned files into .agents/skills/aws-amplify. Each byte stream was checked against its Git blob SHA-1 before writing. The manifest below records the installed files. The toolkit itself is excluded from distribution.

## Decisions made using the installed module
Read SKILL.md, getting-started.md, core-app.md, core-routes.md and deployment-deploy.md. Kept the existing application name in amplify.jsonc. Chose a prebuilt public directory, no package install or server. Implemented shareable scenarios as validated URL fragments, avoiding server rewrites and backend persistence. The browser restores policy, team, duration and review budget. No catch-all route intercepts static files. The tests exercise valid and rejected fragments plus the 12-minute severity tie.

## Local verification
32 policies × 4 scopes passed
Control and export mocks passed
360 budget checks passed
URL state and invalid input fallback passed
Parsed DOM passed
Budget UI passed

## Installed Git blob IDs
    23b005773deeeb1f9aa28e418687003275ea2734  .agents/skills/aws-amplify/SKILL.md
    c0c5507f87e288b6baef963d3ff3aaae457d8dbe  .agents/skills/aws-amplify/references/access-control.md
    13897d6adde834214b3f61caa7c4a8ce7be6e394  .agents/skills/aws-amplify/references/agent-workflows.md
    efb3d4a986c4ff71d984f82b9a4857abe5d08372  .agents/skills/aws-amplify/references/backend-add.md
    48a2d67f9df3a5dad1940a23cdc6d444bb017a73  .agents/skills/aws-amplify/references/backend-auth-config.md
    a7878d80ad7d805f3525681296869984c35243ae  .agents/skills/aws-amplify/references/backend-auth-data-api.md
    7dfe1f22d784e9be026f3bdeac2cf19eb9ee9ee8  .agents/skills/aws-amplify/references/backend-auth-email-templates.md
    2ced1a0dd07403d5815246d064ee8e1884e0752e  .agents/skills/aws-amplify/references/backend-auth-grants-rls.md
    54c2a2ee4c667f771e9d74a6d67f2d89c98c2fcd  .agents/skills/aws-amplify/references/backend-auth-keys.md
    707071c4bfb4c1ae8a8bb8b640c2ef016a1a3bc6  .agents/skills/aws-amplify/references/backend-auth-policies.md
    b32441bcb42419932cf7ac8f3dcda4c636a712da  .agents/skills/aws-amplify/references/backend-auth-signin.md
    20c29f9420305a6d277461f7c0f0497b5d2138fc  .agents/skills/aws-amplify/references/backend-auth-signup-email.md
    64e60b05c25cb678db686fd3314768ca0ff3fecc  .agents/skills/aws-amplify/references/backend-auth-users.md
    6fc09018d9a87b5cc2f0450fc4075d65b7c2e372  .agents/skills/aws-amplify/references/backend-available.md
    8fd404088dd9c140e041d5a8703928f1cc87ba7a  .agents/skills/aws-amplify/references/backend-database-cloud.md
    bbe19087fa078b9514768f24b79d6e2c22b4c375  .agents/skills/aws-amplify/references/backend-database-connect.md
    5cd16671bc05590d1aeebca8b33d84fa73df51d1  .agents/skills/aws-amplify/references/backend-database-local.md
    0464fec3b0c210f5d2a8934e2d1abde253172dbe  .agents/skills/aws-amplify/references/backend-database-orm.md
    03133abe8959608599936578ddd28232e527e3bd  .agents/skills/aws-amplify/references/backend-deploy.md
    eb81c51cb3ee2690d7946842cfb2645e8b1f5c4d  .agents/skills/aws-amplify/references/backend-endpoint.md
    e725c9c24d32aeaae209f4bca799aeed60fe1242  .agents/skills/aws-amplify/references/backend-environments.md
    9f8496d54c09db24549a5f40472ac5792067168b  .agents/skills/aws-amplify/references/backend-local-commands.md
    a9f57e2f38335ba7b8f5484c50d0f5971d51940e  .agents/skills/aws-amplify/references/backend-local-dev-server.md
    a305147a69e0ec040964dc39c9e79fdac41623c4  .agents/skills/aws-amplify/references/backend-local-run.md
    e6bf641aa6005a4dc346bca5301f2fdfb451bf25  .agents/skills/aws-amplify/references/backend-local-setup.md
    44289801aa4f40fb2a28b8b8d6cee91415f72aa6  .agents/skills/aws-amplify/references/backend-migrations-applied.md
    4ac29ae602fc3b121600647464e09cafa583b7ad  .agents/skills/aws-amplify/references/backend-migrations-create.md
    4f442247be2f0ee413ac1aba20e96308145e9ede  .agents/skills/aws-amplify/references/backend-migrations-seed-types.md
    858eabc163fbec5adf8b555e1f0d9f5568905d0d  .agents/skills/aws-amplify/references/backend-overview.md
    54634f47282f0cfbd7e58f32d76040862fb6540b  .agents/skills/aws-amplify/references/backend-page-with-login.md
    6bcf8e757880548e3a3011cb3401c4e17d0515c9  .agents/skills/aws-amplify/references/backend-postgres-best-practices.md
    c160aa9f2b47dc4d8f6f684dd02a35659b36c18e  .agents/skills/aws-amplify/references/backend-remove.md
    c2cda182a83ab00f4f751401797fc3661cc0fabb  .agents/skills/aws-amplify/references/backend-sdk-admin.md
    e3d6cd7e8e3dd8c42fa521fdba74c3f4e08049e7  .agents/skills/aws-amplify/references/backend-sdk-auth.md
    4c430ac6c0edd26883d86b8df841ffd02d0c0b48  .agents/skills/aws-amplify/references/backend-sdk-client.md
    860a4b50fb18e177125a15005992bedaaada31bc  .agents/skills/aws-amplify/references/backend-sdk-server.md
    c62c5f6d5f45599a559bd53959847dd559a0501b  .agents/skills/aws-amplify/references/backend-start.md
    a2958d729f1b2f20706fc2f05c2ff2e6183930de  .agents/skills/aws-amplify/references/backend-troubleshooting-auth.md
    500567a444549c057f61b414b4de989fa52abe40  .agents/skills/aws-amplify/references/backend-troubleshooting-commands.md
    2d17e7d69dbc087ad6320f358288b758f577a8d0  .agents/skills/aws-amplify/references/backend-troubleshooting-data.md
    35de1ba4cb4e8f609d5f7e765553f0fae7ee4d29  .agents/skills/aws-amplify/references/backend-troubleshooting-deploy-failures.md
    d621b0cac42429b9daaf409b73a4024c054426a9  .agents/skills/aws-amplify/references/backend-troubleshooting-deployed.md
    e9241d5b155a05c184fa205c6436646c301a21fd  .agents/skills/aws-amplify/references/backend-troubleshooting-stack.md
    e3542ae6d8916f926a4c32c31a3fdf1c2f5c62ff  .agents/skills/aws-amplify/references/cli-json-output.md
    dd0d253818edc6ff5de629b8560ffb8f9d3de944  .agents/skills/aws-amplify/references/command-output.md
    44a1c892da7d7d49ff06a3a5a037354f8708944d  .agents/skills/aws-amplify/references/core-app.md
    c0b65da67129ec84c2e7f69934db2a05d02b008c  .agents/skills/aws-amplify/references/core-env.md
    799f20072774c5bfc4a72c11dd5efe2366cf1085  .agents/skills/aws-amplify/references/core-git.md
    6fa9abb433a2dbcc70169bbffe41010c8c70376b  .agents/skills/aws-amplify/references/core-routes.md
    9bbed0098340c9cd06294d692bd1cf28cbbdc002  .agents/skills/aws-amplify/references/core-var.md
    a93686fbcbc4244e68c9a2c576b8fd644b3cdeb4  .agents/skills/aws-amplify/references/debugging-access-log.md
    4e56bba09283e86c8cb0847659ed4c90883d19ba  .agents/skills/aws-amplify/references/debugging-build-runtime.md
    b03da81f25b0c0e099c74af3fe17913ecfd76768  .agents/skills/aws-amplify/references/debugging-database-log.md
    38302486dac0d712e82299353d107e0756658dad  .agents/skills/aws-amplify/references/debugging-firewall-log.md
    c3784a8de006787adabad478c07022496c42c6d5  .agents/skills/aws-amplify/references/debugging.md
    5dda6d11ec133f20e972fae11e16c103c88073b3  .agents/skills/aws-amplify/references/deployment-ci-cd.md
    4d450a7413f015c6df33639e5d1453ab6e6cd263  .agents/skills/aws-amplify/references/deployment-deploy.md
    b0c8661fae2f8888c0b345185ed7d5f48bd01c63  .agents/skills/aws-amplify/references/deployment-rollback.md
    f03532942d3bae502a0741169c03ec66a07296f4  .agents/skills/aws-amplify/references/domains.md
    f881d2d016f5c04ac12f78aff4908fc281d68f71  .agents/skills/aws-amplify/references/firewall.md
    457f509ea9a7171b37263c87a3dcb5f6b1948097  .agents/skills/aws-amplify/references/gen2-ai.md
    dbf8ad95bebc016e810cce4049db08c6069a680b  .agents/skills/aws-amplify/references/gen2-auth-backend.md
    98e63774e0fad49bc880633c9a18a9e77b4d0ac9  .agents/skills/aws-amplify/references/gen2-auth-mobile.md
    b520f69b655bacf4614d722650c34dedee6dea85  .agents/skills/aws-amplify/references/gen2-auth-social.md
    d096a04e5efe14e42026dfbdad9057ddea4104eb  .agents/skills/aws-amplify/references/gen2-auth-web.md
    ee2cb5cfea27e3f8dd53c18dd10ab54adc80c3a2  .agents/skills/aws-amplify/references/gen2-cdk-geo-pubsub.md
    cf4bf016a9a2c43341f8139d5dda456a07b4842c  .agents/skills/aws-amplify/references/gen2-data-client.md
    a106a659b67cd6e4c1bd400c9065c1e3296c07aa  .agents/skills/aws-amplify/references/gen2-data-relationships.md
    a9d7a61ade56bc696430125d9c6ec12941d6036c  .agents/skills/aws-amplify/references/gen2-data-schema.md
    eae037386a47136ca7ad41e3f64bd7e89a1211a9  .agents/skills/aws-amplify/references/gen2-frontend-config-mobile.md
    49ff51c9166930b84d39334b0233c47915078d8c  .agents/skills/aws-amplify/references/gen2-frontend-config.md
    c43e064e068fd3cb33d6da6fa42fcbbbbc4460e9  .agents/skills/aws-amplify/references/gen2-functions-apis.md
    8e3b38418c247dd48b0c391442a0e7bc692d4ba3  .agents/skills/aws-amplify/references/gen2-functions.md
    88dda8a61f621efee44bbfe7f711904f1c7f6f4a  .agents/skills/aws-amplify/references/gen2-hosting.md
    b2e89e292380401a2740f4604dc0f4a846d1339f  .agents/skills/aws-amplify/references/gen2-sandbox-secrets.md
    e3213b3d0e5fb9c62dfb8d681f273fcc68bf3a4f  .agents/skills/aws-amplify/references/gen2-scaffolding.md
    bfb11f7edf70de15a4f8a3125ddc88a47029de66  .agents/skills/aws-amplify/references/gen2-storage-client.md
    66d936cb97e34d13e91875ce51fdbfe7d78b289b  .agents/skills/aws-amplify/references/gen2-storage.md
    37914c47568e7ceb670bde1d003015eae2bcb345  .agents/skills/aws-amplify/references/gen2.md
    4b13097719f54f653dccc4fc7fbbd4c0b0bcacb2  .agents/skills/aws-amplify/references/getting-started.md
    848f4e02da6b49f4a1de56d89c2813042bef9259  .agents/skills/aws-amplify/references/gradual-deployment.md
    9fab71d63989e246f84843a2eac57003bb6cbef4  .agents/skills/aws-amplify/references/identity-provider.md
    7261654562b807ac5a0889da4bb00a1ca507dd32  .agents/skills/aws-amplify/references/integration-aws.md
    436d265567108f2c868022835e22d9559db438dd  .agents/skills/aws-amplify/references/integration-custom.md
    3ffd8c40a9136539a4d8d325fa97f006914fcadb  .agents/skills/aws-amplify/references/integration-overview.md
    8661bb5aad4202a34d75a3cb3b6650448bc6c73e  .agents/skills/aws-amplify/references/isr-cache.md
    5be0745e7bd7f9a668688df7a11bc06297b50ace  .agents/skills/aws-amplify/references/logs-config.md
    aea0b57366d8f1b3bfb12d4c8b05a9a0f53736bd  .agents/skills/aws-amplify/references/logs.md
    0f4cb3ac319e6ee35da9fc34fbee17d484467848  .agents/skills/aws-amplify/references/metrics.md
    08c5546c0beb8569c11fbf70f6b61652a71c4564  .agents/skills/aws-amplify/references/networking-vpc.md
    1a124c7493bf45ef5d2d36136319b77f2c3608db  .agents/skills/aws-amplify/references/non-technical-users.md
    84bdf17f45b830ed30f59060cb3f97df381343fe  .agents/skills/aws-amplify/references/pull-request-deployments.md
    36e9ac8f9459cc59dab82881a38babca450c4e4e  .agents/skills/aws-amplify/references/troubleshooting-build.md
    37949f03e2474105f30ce21b89ae76f28f6ebbd5  .agents/skills/aws-amplify/references/troubleshooting-deploy-state.md
    e181bbdce27141bbbd462beb3a96c213c4c1eb41  .agents/skills/aws-amplify/references/troubleshooting-errors.md
    7a5fd44bbe636600a66957c824430d526c8115f1  .agents/skills/aws-amplify/references/troubleshooting-git.md
    7d51c2d308d826b3a8605ca5074f3662391487fe  .agents/skills/aws-amplify/references/troubleshooting-runtime.md
    844baeb9bca024561261aa1e66a0f3d015dc0086  .agents/skills/aws-amplify/references/troubleshooting.md
    1fae04f2050a42e8de480d1a1d122fdb0da66673  .agents/skills/aws-amplify/references/what-not-to-do.md
