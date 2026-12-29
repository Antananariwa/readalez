#!/usr/bin/env bash
# The /leeroy skill's edit lock. From /leeroy until "/leeroy jenkins" (the
# approval) or "/leeroy cancel", Claude's editing tools can write only the
# plan. Shell commands aren't locked: the skill says to only read with them.
#
# .claude/settings.json runs this with one argument:
# - command: the owner typed /leeroy.
# - edit: Claude is about to edit a file. Exit 2 blocks it.
# - status: prints the status line.
#
# While a session is planning, .leeroy/locked/<session ID> holds its plan's path.
set -e
input="$(cat)"
field() { printf '%s' "$input" | jq -r "$1 // \"\""; }
session="$(field .session_id)"
lock="$CLAUDE_PROJECT_DIR/.leeroy/locked/$session"
plan="$(cat "$lock" 2>/dev/null || true)"

tell_claude() {
  jq -n --arg text "$1" '{hookSpecificOutput:
    {hookEventName: "UserPromptExpansion", additionalContext: $text}}'
}
refuse() { jq -n --arg reason "$1" '{decision: "block", reason: $reason}'; }

case "$1" in
  command)
    case "$(field .command_args | tr -d '[:space:].!' | tr '[:upper:]' '[:lower:]')" in
      jenkins)
        if [ -z "$plan" ]; then
          refuse "Nothing is being planned."
        elif [ ! -s "$plan" ]; then
          refuse "There's no written plan yet. Ask for it first, or type /leeroy cancel."
        else
          rm "$lock"
          tell_claude "The owner approved the plan in $plan. Edits are unlocked. Start the work."
        fi
        ;;
      cancel)
        rm -f "$lock"
        tell_claude "The owner cancelled planning. Edits are unlocked."
        ;;
      *)
        if [ -z "$plan" ]; then
          plan="$CLAUDE_PROJECT_DIR/.leeroy/$(date +%Y-%m-%d-%H%M%S)-${session:0:8}.md"
          mkdir -p "$(dirname "$lock")"
          printf '%s' "$plan" >"$lock"
        fi
        tell_claude "Edits are locked. The plan file is $plan, the only file you can edit until the owner approves the plan."
        ;;
    esac
    ;;
  edit)
    [ -n "$plan" ] || exit 0
    [ "$(field '.tool_input.file_path // .tool_input.notebook_path')" != "$plan" ] || exit 0
    echo "Edits are locked while planning with /leeroy. You can edit only $plan until the owner approves the plan." >&2
    exit 2
    ;;
  status)
    [ -n "$plan" ] || exit 0
    # Bold black on yellow, then plain text.
    printf '\033[1;30;43m LEEROY PLANNING \033[0m edits locked · /leeroy jenkins starts the work · /leeroy cancel stops\n'
    ;;
esac
