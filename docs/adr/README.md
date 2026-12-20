# Architecture decision records

This folder holds the significant technical decisions, one per ADR. This file says which decisions get one, and gives the format, the numbering and the one change a merged ADR allows.

## Which decisions get an ADR

A decision gets an ADR when it affects "the structure, non-functional characteristics, dependencies, interfaces, or construction techniques" ([Nygard](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)), the five kinds [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html) names too, or when it is "difficult to reverse" ([Microsoft](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)).

## Format

Copy [0000-template.md](0000-template.md). It follows Nygard's format with a Date line, as [adr-tools](https://github.com/npryce/adr-tools/blob/b3279baf9be2207d1a4f4bbd608fd0b591c72aee/src/template.md) writes it:

- **Title:** `# N. The decision, as a short phrase`, in a file named `NNNN-the-decision.md`.
- **Date:** the day of the decision.
- **Status:** `Accepted`. As in the [GDS Way](https://gds-way.digital.cabinet-office.gov.uk/standards/architecture-decisions.html), "an ADR in the `main` branch of your GitHub repository is accepted".
- **Context:** "the forces at play" (Nygard).
- **Decision:** the response to those forces, "in full sentences, with active voice" (Nygard). Then each option turned down: "We rejected option … because …" ([MADR](https://github.com/adr/madr/blob/develop/template/adr-template.md)).
- **Consequences:** "All consequences should be listed here, not just the 'positive' ones" (Nygard), with any "changes in the product context that should trigger the team to reevaluate the decision" ([Fowler](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html)).

"The whole document should be one or two pages long" (Nygard). "Keep records pithy, assertive, on-topic, and factual", and "Avoid making decision records design guides": "the decision must be clear and stand alone" without linked material (Microsoft).

## Numbers

"ADRs will be numbered sequentially and monotonically. Numbers will not be reused." (Nygard)

## After merge

"The ADR serves as an append-only log. Don't go back and edit accepted records." (Microsoft)

A changed decision gets a new ADR, which names the ADR it supersedes or amends. The old ADR's Status section then changes, as [adr-tools](https://github.com/npryce/adr-tools/blob/b3279baf9be2207d1a4f4bbd608fd0b591c72aee/src/adr-new#L42-L48) marks it, and nothing else in it does:

- `Superseded by ADR NNNN` replaces `Accepted` when the new ADR replaces the whole decision.
- `Amended by ADR NNNN` follows `Accepted` when the new ADR changes part of it.
