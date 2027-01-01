# Working on TagBack

Read docs/design.md and docs/build-plan.md before implementing a feature. Preserve the owner and finder trust boundaries. Authorize every owner operation on the server. Verify database policies independently and keep public responses limited to explicit public fields.

Use supported libraries for authentication, token handling and QR generation. Keep fixtures synthetic, secrets outside Git, and private data out of logs and evidence. Add regression coverage when changing authorization, privacy, token behavior or abuse controls.

Record Codex use and actual verification in EVIDENCE.md. Mark work incomplete until verified.

## Build with Codex

Use the weighted criteria in [the judging guide](JUDGING.md) for every milestone. Update EVIDENCE.md with stage, actual model and effort if visible, why the tool fit, the observed result, reviewer feedback and a commit or test. Distinguish planned checks from verified outcomes. Never infer past settings. Preserve both planning and implementation history. Verify the runnable archive and public revision before submission.
