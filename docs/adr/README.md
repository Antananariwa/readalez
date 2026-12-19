# Architecture decision records

Each ADR records one significant technical decision, as it was made. A merged ADR is never edited, apart from its Status line: when a later ADR supersedes or amends it, that line becomes `Superseded by ADR NNNN` or `Amended by ADR NNNN`. "The ADR serves as an append-only log. Don't go back and edit accepted records" ([Azure Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)).

## Which decisions get an ADR

A decision gets an ADR when it affects the app's structure, its quality attributes (such as performance, size, security or offline use), its dependencies or interfaces, or how it is built, tested or developed ([Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)), or when it is hard to reverse ([Azure Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)). Examples: the framework (ADR 0002), the host (ADR 0006) and the storage (ADR 0007).

## Format

Copy [0000-template.md](0000-template.md) to `NNNN-the-decision.md`, with the next number. Numbers are never reused. The parts are Nygard's, with a Date line added:

- **Title:** `# N. The decision, as a short phrase`.
- **Date:** the day the decision was made.
- **Status:** `Accepted`. The PR is the proposal, and merging it accepts the ADR, as in the [GDS Way](https://gds-way.digital.cabinet-office.gov.uk/standards/architecture-decisions.html).
- **Context:** the forces at play, and the options weighed.
- **Decision:** what was decided, and why the other options lost.
- **Consequences:** what follows, good and bad, and when to revisit it.

An ADR "focuses on the reason for the decision rather than how the team implemented it" ([AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)).
