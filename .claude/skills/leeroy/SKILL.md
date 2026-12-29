---
name: leeroy
description: Starts a planning mode. Plans any work with the owner in plain conversation, and does it once they approve the plan.
argument-hint: "what to plan | jenkins | cancel"
disable-model-invocation: true
---

# Leeroy

The owner's request: $ARGUMENTS

It can be any work: an issue, something that has no issue, or writing a new issue. If it's empty, ask what they want to plan, and stop.

If the request is only `jenkins`, the owner approved the plan you wrote in this conversation. Go to phase 5. If it's only `cancel`, planning is over without an approved plan, and none of the phases apply any more. Say so in one line, and wait for the owner. If you're already planning, take the request as the owner's next message.

Plan this with the owner, then do the work. The owner's comments shape the plan, so they come before it.

Go through the phases in order. In phases 1 to 4, every turn ends with a plain message to the owner, and then you wait for the answer. Write it for someone who hasn't read the issue or the code: short sentences, and no term or file name they'd have to look up. Only the plan itself needs those.

End each of these messages with one line that says which stage we're at, what you need from the owner, and how to move on. For example:

- **First message:** "Stage: decisions. Tell me what you'd change. Happy with all of it? Say so, and I'll write the plan."
- **Back and forth:** "Stage: decisions. Only number 2 is still open." Or, when nothing is: "Nothing is open any more. Shall I write the plan?"
- **Plan:** "Stage: plan. Are we done planning? Type `/leeroy jenkins` to start the work, or tell me what to change."

Until the owner approves the plan, you can edit only the plan file. A hook blocks other edits, but not shell commands: use those only to read and to run checks, and change nothing with them, on GitHub either.

## 1. Research

- If the request asks you to choose an issue, read the open issues and take the most logical next one that nothing blocks.
- Read the issue with its comments, if there is one, the code and the docs the work touches, and how established projects do it (CLAUDE.md, Decisions).
- Settle the small things yourself.

## 2. First message

Send this, with nothing before it, and stop:

- **What it's about:** the problem and what will change, in two or three sentences. If you chose the issue, or the request doesn't match the issue it names, say which one you took and why.
- **What I decided:** one line each, with the reason where it isn't obvious. Include every choice the owner would notice in the result.
- **Your call:** numbered. For each, your pick first, then the alternatives and what each costs.
- **Worth a look:** screens, files or links that help the owner decide. Leave it out if there are none.

## 3. Back and forth

- Answer what the owner said, then list only what changed and what's still open.
- If they object, reread their messages from the start before you answer. If you can't tell what they mean, ask one plain question.
- Take as many rounds as they want. Write the plan when they ask for it, not when you think it's ready.

## 4. Plan

Write the full plan to the plan file: why, what changes and where, the tests, and how to verify it. Then send, in this order:

1. The plan, in full.
2. **In short**, for the owner's final decisions, in a few lines:
   - what's new or different since the first message
   - how the decisions worked out, and the problems they caused
   - anything left to decide

If they ask for changes, update the file. Then send what changed and a new **In short**, not the whole plan again.

## 5. Work

Start when a hook's message says the owner approved the plan. Nothing else is approval: if they approve in other words, ask them to type `/leeroy jenkins`. Follow CLAUDE.md, Workflow.

If the work shows that something the owner decided won't hold, stop and tell them. Decide the rest yourself, and say so in the PR.
