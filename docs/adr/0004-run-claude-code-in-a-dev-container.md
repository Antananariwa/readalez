# 4. Run Claude Code in Anthropic's reference dev container

Date: 2026-10-30

## Status

Accepted

## Context

Claude Code builds this app with little supervision, so it must not run loose on the owner's PC. Anthropic warns that, with all permissions granted, a dev container doesn't "prevent a malicious project from exfiltrating anything accessible inside the container, including the Claude Code credentials" ([Claude Code, Development containers](https://code.claude.com/docs/en/devcontainer)). So what goes inside the container matters as much as its walls.

## Decision

We will run Claude Code only inside a copy of Anthropic's reference dev container, on Docker Desktop with WSL 2. Its firewall "limits outbound traffic to the destinations the script allows", and it runs Claude Code "as a non-root user" ([Claude Code, Development containers](https://code.claude.com/docs/en/devcontainer)). Anthropic calls it "a working example rather than a maintained base image", so fixes to the copy are ours. The copy's firewall also opens web ports (ADR 0010), and its image holds Playwright's browsers (ADR 0005).

What goes inside is kept to the minimum:

- The owner's Git login, SSH keys and SSH agent stay out.
- The only GitHub credential is a fine-grained token for this repo alone.
- Claude Code's project settings deny merging, since merging is the owner's review step. They turn off claude.ai connectors, since those reach the owner's accounts outside this repo.
- Claude Code runs in auto mode, where a classifier "reviews actions before they run and blocks the ones it judges risky" ([Claude Code, Permission modes](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)), so routine actions don't wait for a prompt. Project settings can't turn it on ([Claude Code, Settings](https://code.claude.com/docs/en/settings#a-value-you-set-is-ignored)), so the repo can't grant it to itself.

We rejected running Claude Code directly on the PC because it would reach the owner's files, logins and home network.

We rejected Anthropic's Claude Code Dev Container Feature, which installs Claude Code into any dev container, because it brings no firewall ([its `install.sh`](https://github.com/anthropics/devcontainer-features/blob/5f27209dc5d554f05d20af15bf86ae2b674a3154/src/claude-code/install.sh)).

## Consequences

- Claude Code runs as a non-root user and reaches only what the firewall allows (ADR 0010).
- The firewall fails open: if its script fails at start, the container runs without it.
- No volume holds the GitHub login, so the token never sits on a volume, and each rebuild needs a new login.
- A change to the container takes effect only when the owner rebuilds it.
- Anthropic's later changes to the reference don't reach the copy by themselves.
