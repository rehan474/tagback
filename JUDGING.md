# TagBack | Judge walkthrough

[Live TagBack demo](https://tagback-rehan474.vercel.app/#demo) · [Privacy](https://tagback-rehan474.vercel.app/privacy)

The public demo uses sample messages in your browser. Use the local release for real SQLite writes and printable tags.

A finder at baggage claim needs a way to report a bag without learning the owner's phone number. The owner also needs a way to retire a copied tag without losing earlier messages. This is a design scenario. Real-world recovery rates have not been measured.

## Run the candidate

Unzip the release, open a terminal in the folder containing package.json and use Node.js 26 with npm. The dependency install requires internet access. No hosted account or keys are needed.

```sh
npm ci
npm run verify
TAGBACK_LOCAL_WORKSPACE=1 npm start -- --hostname 127.0.0.1 --port 3017
```

On PowerShell set `$env:TAGBACK_LOCAL_WORKSPACE="1"` before running the npm start command without its environment prefix.

1. Open [My tags](http://127.0.0.1:3017/workspace). Create a tag with a synthetic private nickname such as “Blue Sky 47”. Inspect the printable label for accidental disclosure.
2. Open the finder URL in a private window on the same computer. Check that the nickname and owner contact details are absent. Send “Left at desk 4”.
3. Return to the original window. Check the exact text, archive it and restore it.
4. Replace the tag. Reopen the original finder URL. It should no longer accept messages. The previous message should remain in the inbox.
5. Compare with the [homepage simulation](http://127.0.0.1:3017/#demo), which uses preset text and does not write to the owner inbox.

The local SQLite workspace is for a single machine. A separate phone cannot reach its loopback address. Stop with Ctrl+C. Keep the original browser session for owner access. Use synthetic data only.

## Evidence by judging criterion

| Criterion | Points | What to inspect |
|---|---:|---|
| Lifecycle coverage and depth | 30 | [Eight-stage record](EVIDENCE.md#competition-evidence-index), including outstanding verification |
| Codex capability use and fit | 25 | Compare the visual concept, implementation, browser findings and regression tests in the record |
| Model and reasoning-effort discipline | 20 | Check recorded settings and gaps in the [model record](EVIDENCE.md#model-record). No inferred settings |
| Working result and engineering craft | 15 | Run the walkthrough and inspect [replacement tests](tests/local-label.test.mjs) and [ownership tests](tests/ownership.test.mjs) |
| Problem worth solving and originality | 10 | Check what the finder can see and whether the owner can retire a compromised label without losing history |

## Before submission

Verify the public GitHub revision contains the implementation, history, AGENTS.md and evidence. Attach the evidence and runnable archive. Record a clean-machine run and hosted CI result. Keep physical scanning, managed authentication and production deployment claims separate from local results.

## Release rehearsal for maintainers

From a clean repository root on macOS or Linux, run the following commands in a shell with Node 26, Git and unzip. The ZIP contains committed files only. Keep the public repository link alongside it for commit history.

```sh
(
  set -eu
  test -z "$(git status --porcelain)"
  revision=$(git rev-parse HEAD)
  release=$(mktemp -d)
  echo "$release/tagback-$revision.zip"
  git archive --prefix=tagback/ --format=zip -o "$release/tagback-$revision.zip" "$revision"
  unzip -q "$release/tagback-$revision.zip" -d "$release"
  cd "$release/tagback"
  npm ci
  npm run verify
)
```

Run the walkthrough above from the extracted folder. Check the exported PNG for each wording option. Try the scanner photo fallback with the exported label. Record the revision, environment and actual results in the PR. Distinguish a clean directory on the development computer from a separate machine.
