# Architecture decision records

This folder holds the significant technical decisions, one per ADR. This file says which decisions get one, and gives the format, the numbering and how a merged ADR may change.

## Which decisions get an ADR

A decision is significant when it affects the app's structure, its quality attributes (such as performance, size, security or offline use), its dependencies or interfaces, or how it is built, tested or developed. A decision that is hard to reverse is significant too. Michael Nygard records the decisions that "affect the structure, non-functional characteristics, dependencies, interfaces, or construction techniques" ([Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)). Microsoft adds choices that "are difficult to reverse" ([Azure Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)). Examples: the framework (ADR 0002), the host (ADR 0006), the storage (ADR 0007) and the dev container's firewall (ADR 0010).

- A significant decision gets its ADR in the same PR as the decision.
- Any other decision is small and gets no ADR, even when an ADR names it. Examples: how one function or component is written, a test helper, a single lint rule. Joel Parker Henderson's ADR guide skips an ADR "when a decision is limited in scope and time and risk and cost" ([architecture-decision-record](https://github.com/joelparkerhenderson/architecture-decision-record)). A small decision's reason goes in the PR, or in a comment when it belongs to that code. If it puts a line of an ADR out of date, that ADR gets a dated note ([After merge](#after-merge)).
- These never get an ADR, even when they matter, because each has its own home:
  - product behaviour and its reasons: SPEC.md;
  - rules for working and writing: CLAUDE.md, and the agents and skills in `.claude/`;
  - a doc's layout and the rules for that doc alone: its intro;
  - how-to steps: a comment or script next to the code they apply to.

  ADR 0001, the decision to keep ADRs, is the one exception. The first ADR of [adr-tools](https://github.com/npryce/adr-tools/blob/b3279baf9be2207d1a4f4bbd608fd0b591c72aee/doc/adr/0001-record-architecture-decisions.md) records the same decision.

  An ADR may still state, in its own words, the product need or working rule behind its decision. Nygard's Context holds the forces at play, "including technological, political, social, and project local" ([Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)).

## Format

Each ADR follows Nygard's format, with a Date line added, and runs to one or two pages. Copy [0000-template.md](0000-template.md). An ADR has these parts:

- **Title:** `# N. The decision, as a short phrase`, in a file named `NNNN-the-decision.md`.
- **Date:** the day the decision took the form the ADR records.
- **Status:** `Accepted`. The PR is the proposal, and merging it accepts the ADR, as in the [GDS Way](https://gds-way.digital.cabinet-office.gov.uk/standards/architecture-decisions.html).
- **Context:** the forces at play when the decision was made, with links to what was read, and the options weighed, if any were.
- **Decision:** what was decided, in full sentences, and why the other options were not chosen.
- **Consequences:** what follows from the decision, good and bad, and when to revisit it, if anything would call for that.

An ADR states its context in its own words, as it stood on its date. It links only to outside sources and other ADRs, and names a file in the repo only as it was then, never as the source of a fact. Microsoft's guidance allows a linked document only as extra material: "the decision must be clear and stand alone without that material" ([Azure Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)).

## Numbers

ADRs are "numbered sequentially and monotonically", and "Numbers will not be reused" ([Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)). From #131 on, a new ADR takes the next number, and a merged ADR keeps its number, so a link to a number always leads to the same decision. Issues, PRs and `docs/reviews.md` from before #131 use the numbers of their time. A number that a branch used and dropped before it merged is free.

## After merge

A merged ADR records a decision as it stood on its date. ADRs 0001 to 0014 state theirs as they stood when #134 merged instead (#131). The rules below apply to them from that merge. A line that went out of date stays as written. The ADR changes only in three ways:

- **Its Status line, when a later ADR changes what it decided.** [adr-tools](https://github.com/npryce/adr-tools/blob/b3279baf9be2207d1a4f4bbd608fd0b591c72aee/src/adr-new#L43-L49) links ADRs as superseded or amended. Here the Status line says it in one of two forms:
  - `Superseded by ADR NNNN`, when the later ADR replaces the whole decision.
  - `Accepted; amended by ADR NNNN, which …`, when it changes or adds to part of the decision, with what it changes after "which". Each further amendment follows, in number order: `Accepted; amended by ADR NNNN, which …; amended by ADR MMMM, which …`.
- **A dated note under Consequences, when a line went out of date in any other way:** a fact outside the project changed or was learned later, a small change was made without an ADR, or a later ADR changed a fact this ADR rests on but not what it decided. It starts with the day it is written, as in `2026-12-01: …`. No note is needed when the Status line already names the ADR that put the line out of date.
- **A fix of a fact that was wrong when written, or of a link that no longer leads to what it cited.**

A changed decision gets a new ADR, which says which ADR it supersedes or amends.
