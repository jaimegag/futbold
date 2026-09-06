# Quick Task Archive

This directory holds completed quick-task PLAN and SUMMARY files, archived here at milestone
close. A quick task is finished the moment its SUMMARY is written — it does not wait for the
milestone around it to close before being archived.

## Why this directory carries no version prefix

Every other entry directly under `.planning/milestones/` carries a `vX.Y-` prefix (flat files
like `v4.0-RESEARCH-SUMMARY.md`, or per-milestone directories like `v4.3-phases/`). This
directory deliberately does not. Each archived file's own `milestone_context:` front matter
records its provenance more precisely than a directory name ever could — and at least one
archived quick task's true value has no correct version bucket: `260823-d7k`'s milestone context
reads "between milestones — after the v4.2 close and before v4.3 was scoped," which no
`vX.Y-quick/` directory name can represent without being wrong. A single unversioned directory
avoids inventing a bucket that doesn't exist.

This also deliberately diverges from upstream gsd-core's `--archive-quick` behavior, which
buckets quick tasks into a versioned `vX.Y-quick/` directory and moves directories only. That
flag is inert here regardless, since this project's quick tasks are loose files, not
directories.

See `CLAUDE.md`'s `## Planning Directory Archive Policy` section for the authoritative policy
this directory implements.
