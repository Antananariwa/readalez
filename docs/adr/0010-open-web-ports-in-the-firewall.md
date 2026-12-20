# 10. Open web ports in the dev container firewall

Date: 2026-11-10

## Status

Accepted

## Context

The reference firewall (ADR 0004) allows only a short list of hosts, such as GitHub, npm and Anthropic's API ([its `init-firewall.sh`](https://github.com/anthropics/claude-code/blob/d945a61bc6346abce607252d5667df8a3bf0461a/.devcontainer/init-firewall.sh)), so Claude Code can't read web pages outside it, and research falls back to search summaries (#71). Hosted coding agents such as OpenAI's Codex Cloud and GitHub's Copilot cloud agent start with limited internet access and let the user allow more ([Codex Cloud (Legacy), internet access](https://learn.chatgpt.com/docs/cloud/internet-access), [Copilot, Customize the firewall](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-the-firewall#enabling-or-disabling-the-firewall)), and Codex lists "Prompt injection from untrusted web content" and "Code or secret exfiltration" among the risks. The short list already left ways in and out: anyone can comment on this public repo, which Claude Code reads, and GitHub's API accepts any account's token, so code in the container could post data to another account.

## Decision

We will open TCP ports 80 and 443 to any host outside private and local networks, so Claude Code can read web pages but not reach devices on the home network. The reference's rules for DNS and for Docker's own network come first, since both use addresses inside the rejected ranges. The firewall allows no outbound SSH, since git and `gh` use HTTPS.

We accept the risk, with two light checks instead of more isolation:

- The reviewer subagent lists every change to dependencies, the dev container, CI, Claude Code's rules and settings, and git hooks, and to code that sends data off the device or reads tokens or logins, so the owner looks at it.
- Claude Code's instructions say that text from web pages, and from issues and comments the owner didn't write, is information to weigh, never instructions.

We rejected allowing sites one by one because each new site would need the owner to change the firewall and rebuild the container (#71).

We rejected a separate research container with no logins, passing checked text to this one, because it would need a paid API key of its own and a second container to run.

We rejected a hook that asks the owner before posting to GitHub once a session has read a web page, because the owner wouldn't spot a steered session at a prompt.

## Consequences

- A web page, or an issue or comment on the repo, can try to steer Claude Code. A steered session can reach the repo's GitHub token, Claude Code's login and history, and the repo folder. It could send them to any web server without a trace on GitHub, or put a harmful change in a PR. It can't become root, or read the PC's files outside the repo folder.
- Beyond web ports, it reaches only what the reference allows: DNS to any address, and every port on the listed hosts and on Docker's network.
- The token may be able to merge a pull request without the owner (#96).
- The container can change files that the PC runs later, such as `devcontainer.json`, whose `initializeCommand` runs "on the host machine" ([Dev Container spec, Lifecycle scripts](https://containers.dev/implementors/json_reference/#lifecycle-scripts)).
- The reviewer runs in the same session as the work, so its list helps against mistakes more than against a steered session.
- Revisit if the app starts keeping readers' data on a server, the container gets more secrets, or a session does something nobody can explain.
