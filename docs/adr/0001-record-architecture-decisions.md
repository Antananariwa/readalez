# 1. Record architecture decisions

Date: 2026-10-27

## Status

Accepted

## Context

Claude Code builds most of this project, across many separate sessions. A session that meets a past decision without its reasons "has only two choices": "Blindly accept the decision" or "Blindly change it" ([Nygard, Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)).

## Decision

- Record each significant technical decision as an Architecture Decision Record in `docs/adr/`, one decision per file, in Nygard's format.
- A decision is significant when it affects the app's structure, its quality attributes (such as performance, size, security or offline use), its dependencies or interfaces, or how it is built, tested or developed. A decision that is hard to reverse is significant too.
- A changed decision gets a new ADR, which says which ADR it supersedes or amends.

## Consequences

- The reasons travel with the decisions, so a later session can judge whether a decision still holds.
- Changing a decision means writing down why, in the same PR as the change.
