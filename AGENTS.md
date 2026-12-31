# Working on TagBack

Read docs/design.md and docs/build-plan.md before implementing a feature. Preserve the owner and finder trust boundaries. Authorize every owner operation on the server. Verify database policies independently and keep public responses limited to explicit public fields.

Use supported libraries for authentication, token handling and QR generation. Keep fixtures synthetic, secrets outside Git, and private data out of logs and evidence. Add regression coverage when changing authorization, privacy, token behavior or abuse controls.

Record Codex use and actual verification in EVIDENCE.md. Mark work incomplete until verified.
