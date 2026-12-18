@AGENTS.md

## Claude workflow

This repo runs the `hg` plugin (`hg@hg-sdlc`), installed at user scope.

- `/hg:fix-issue <N>`: a GitHub issue to a reviewed PR, in its own worktree.
- `/hg:create-pr`: open a PR.
- `/hg:solve-comments`: work through PR review comments.

Repo values live in `.claude/delivery-profile.md` and `REVIEW.md`.

### Trimmed for a personal repo, built for speed

- **No CI yet.** The profile's only required check is `none`. When
  `/hg:fix-issue` reaches its CI green gate, there is nothing to wait for:
  the local pre-PR gate (`npm run verify`, run by the plugin's hook before
  every push) is the gate. Report the PR as done once it is open and verify
  passed.
- **No releases or staging.** Skip `/hg:release` and any staging step.
  Merging to `main` is shipping.
- **No Jira.** The tracker is GitHub issues. Skip Jira steps.
- **Keep plans short.** A plan for a small issue is a few bullets, not a
  document. Skip the plan review loop for changes under about 200 lines.
- The committed `.claude/settings.json` enables the plugin but doesn't name
  its marketplace, so `onboard.sh status` shows `settings: needs-update`.
  That is deliberate: this is a public repo and the plugin is installed at
  user scope.

## Bash commands in a worktree

Claude Code refuses a Bash command in a worktree session when it can't
verify the command stays inside the worktree. Write commands it can verify:

- **One command per Bash call.** No chains with `&&`, `||` or `;`, no loops.
- **No `cd`.** Use `git -C <absolute path>` and absolute paths.
- **No heredocs.** Write the text to a file, then pass the file
  (`gh pr create --body-file <path>`).
- **Literal paths.** Paste the expanded absolute path, never a variable-built one.
