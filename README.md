# CueFall

[Open the notice rehearsal](https://gqzy1.github.io/cuefall-genlayer/)

A venue may announce a gate change over the PA, print it on tickets and put it on screens. Which instructions vanish for someone who cannot hear the PA? Does the printed notice actively contradict the screen? CueFall produces a public, replayable answer for a specific set of messages.

## Rehearse a failure

Choose a published example, then switch off feeds. Columns follow input order. A check means full support, a dot means insufficient information and a cross means contradiction. The original verdict stays visible while each row responds to the simulated outage. Expand the source messages to inspect the exact wording.

To publish, enter 1–6 atomic facts (3–200 characters each) and 2–5 distinct messages (3–700 characters each), one per line. Use public text only. A fresh in-memory signer uses Studio test credits. Copy the resulting report key to share or reload. A pending receipt can be checked in the explorer. Reload the key after finalization before submitting again.

## Trust boundary

The author controls the required facts and transcripts. The question is what those words convey, not whether a gate really opened. A conventional contract can compute set inclusion but cannot establish that “6 pm” means the same time as “18:00” across arbitrary natural language. Each GenLayer validator independently interprets the original messages without seeing a proposed interpretation in its prompt. The equivalence function checks shape and integer domains and requires exact equality for every cell. One disagreement invalidates that validator's approval even when both matrices imply the same headline.

For each fact collect the channel indices that support it. Losing all members of that set removes support. Discard duplicate sets and strict supersets to obtain all minimal outages. An empty cut means an existing gap. Conflicts take priority over gaps, followed by single points of failure and finally redundant coverage. The contract stores the source, matrix, minimum support count and cuts together under lowercase sender/tag. A repeated key fails. Corrections get a new report.

## Reproduce

Stable StudioNet 61999 at https://studio.genlayer.com/api. Contract `0xB5b8af11B433ea9249911Dc3d725918f800F5cE5`. [Deployment](https://explorer-studio.genlayer.com/tx/0x8a36a6aa859ac4f8b658801f29de85e34fcf6759555256dd4fcb5ab94555a1a6). See [evidence.json](evidence.json) for hashes, report keys and the earlier reverted EVM attempt. [GenVM check](lint.json) uses the SDK declared in cuefall.py.

With Node 24, Python 3 and genvm-lint installed:

```sh
npm ci
npm test
genvm-lint check cuefall.py --json
npm audit
npm run build
npm run verify
```

The verifier reads receipts, compares deployed source bytes by SHA-256 and reads reports at LATEST_FINAL. For a separate instance use a fresh checkout, move evidence.json aside and run `node live.js --deploy` once. This writes to StudioNet and saves transaction hashes for resumption. Rebuild after changing the manifest.

## Limits

An agreed interpretation can still be wrong. Ambiguity, prompt injection and shared model bias can affect results. Review original messages before relying on a verdict. Each feed is treated as independently available. The tool cannot certify accessibility, physical delivery, translation quality or shared infrastructure. Identical normalized texts are rejected, so represent identical copies as a single feed. Public reports are immutable. Test credits and validator availability depend on StudioNet.

## Browser transaction

[FRAGILE on StudioNet](https://explorer-studio.genlayer.com/tx/0x8a398b1e8f3e3fd7511a3b0ac96b3e1ce8048db698d6f02d627a5d1efb30441c) was published from the production build in Chromium at 390px. The test harness forwarded browser RPC payloads unchanged through Node to the Studio endpoint. The browser signed the transaction. Run `node browser-check.js` for an independent receipt and state check.

Load `0x3af61e25d32d9398f5b47e7167487e2f8fbe45ef/mxqdz3zk` and mute Feed 1. Both messages convey the opening time but only the first names Gate B. The gate disappears while the opening time survives. Indices in contract cuts start at zero. Displayed feed numbers start at one.
