import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { whyNotReadOnly } from "../../.claude/hooks/leeroy.ts";

// The /leeroy skill's edit lock (#170).

const root = fileURLToPath(new URL("../..", import.meta.url));

describe("shell commands while planning", () => {
  it.each([
    "git status -sb && git log --oneline -5",
    "git -C /workspace diff origin/main...HEAD -- src",
    "git show HEAD:package.json | head -20",
    "git fetch -q origin",
    "git branch --show-current",
    "gh issue view 101 --comments",
    "gh issue list --state open --limit 60; gh pr list",
    `gh issue view 1 --json title -q '"#\\(.title)" | ascii_upcase'`,
    "gh api repos/o/r/issues/1/comments --paginate",
    "grep -rn 'a > b; rm -rf /' src 2>/dev/null | wc -l",
    'grep -n "book" src/ui/Library.tsx >/dev/null 2>&1',
    "sed -n '10,20p;30p' SPEC.md",
    "sed -n 5p SPEC.md",
    "find src -name '*.ts' -newer package.json",
    "ls src \\\n  docs",
    "cd /workspace\ncat package.json",
    "sort a.txt | uniq -c",
    "curl -sSL -m 20 https://example.com/a.md | grep -n plan",
  ])("lets through: %s", (command) => {
    expect(whyNotReadOnly(command)).toBeNull();
  });

  it.each([
    "echo hi > file.txt",
    "echo hi >> file.txt",
    "echo hi >| file.txt",
    "cat a 2> errors.txt",
    "cat <<EOF",
    "echo $(rm a)",
    'echo "$(rm a)"',
    "echo `rm a`",
    "diff <(rm a) b",
    "(rm a)",
    "cat a | tee b",
    "cat a && rm a",
    "cat a\nrm a",
    "cat a & rm a",
    "X=1 cat a",
    "sed -i s/a/b/ file",
    "sed -n 'w out' file",
    "sed -n -i 1p file",
    "find . -delete",
    "find . -exec rm {} +",
    "find . -name '*.ts' -fprint out",
    "sort -o out a",
    "sort -uo out a",
    "sort --output=out a",
    "uniq a out",
    "grep --save-config a",
    "git commit -m x",
    "git switch main",
    "git branch new",
    "git branch -D old",
    "git -c core.pager=rm log",
    "git diff --output=out",
    "git diff --ext-diff",
    "git grep -Orm a",
    "git fetch --upload-pack=x origin",
    "git",
    "gh issue create --title x",
    "gh issue comment 1 --body x",
    "gh pr merge 1",
    "gh api repos/o/r/issues -f title=x",
    "gh api -XPOST repos/o/r/issues",
    "gh api -iXPOST repos/o/r/issues",
    "gh api --method=POST repos/o/r/issues",
    "curl -o out https://example.com",
    "curl -d x https://example.com",
    "npm install left-pad",
    "npm run check",
    "node -e 1",
    "awk '{ print > \"f\" }' a",
    "cat 'unclosed",
    "/bin/rm a",
  ])("refuses: %s", (command) => {
    expect(whyNotReadOnly(command)).toEqual(expect.any(String));
  });
});

// Runs the hook commands from .claude/settings.json as Claude Code does: in a
// shell, with the event on stdin and CLAUDE_PROJECT_DIR set.
describe("the hooks in .claude/settings.json", () => {
  interface Hook {
    command: string;
    onFailure?: string;
  }
  const settings = JSON.parse(
    readFileSync(join(root, ".claude/settings.json"), "utf8"),
  ) as {
    hooks: Record<string, { matcher?: string; hooks: Hook[] }[]>;
    statusLine: { command: string };
  };
  const hook = (event: string): Hook =>
    settings.hooks[event]!.flatMap((group) => group.hooks).find((h) =>
      h.command.includes("leeroy.ts"),
    )!;

  let project: string;
  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "leeroy-"));
    mkdirSync(join(project, ".claude/hooks"), { recursive: true });
    writeFileSync(
      join(project, ".claude/hooks/leeroy.ts"),
      readFileSync(join(root, ".claude/hooks/leeroy.ts")),
    );
  });
  afterEach(() => rmSync(project, { recursive: true, force: true }));

  function run(command: string, input: object, session = "s1") {
    const result = spawnSync("sh", ["-c", command], {
      input: JSON.stringify({ session_id: session, cwd: project, ...input }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: project },
      encoding: "utf8",
    });
    return { code: result.status, out: result.stdout, err: result.stderr };
  }
  const leeroy = (args: string, session?: string) =>
    run(
      hook("UserPromptExpansion").command,
      { command_name: "leeroy", command_args: args },
      session,
    );
  const tool = (name: string, input: object, session?: string) =>
    run(
      hook("PreToolUse").command,
      { tool_name: name, tool_input: input },
      session,
    );
  const edit = (path: string, session?: string) =>
    tool("Write", { file_path: path, content: "x" }, session);
  const status = () => run(settings.statusLine.command, {}).out;

  /** Starts planning; returns the plan's path as the hook gives it. */
  function start(args = "#101"): string {
    const { code, out } = leeroy(args);
    expect(code).toBe(0);
    const context = (
      JSON.parse(out) as { hookSpecificOutput: { additionalContext: string } }
    ).hookSpecificOutput.additionalContext;
    return /\S+\.md/.exec(context)![0];
  }

  it("block the action if they fail", () => {
    expect(hook("PreToolUse").onFailure).toBe("block");
    expect(hook("PreSkillShellCommand").onFailure).toBe("block");
    expect(hook("UserPromptExpansion").onFailure).toBe("block");
  });

  it("change nothing in a session that isn't planning", () => {
    expect(edit(join(project, "a.ts")).code).toBe(0);
    expect(status()).toBe("");
    start();
    expect(edit(join(project, "a.ts"), "another").code).toBe(0);
  });

  it.each(["jenkins", "cancel"])(
    "refuse /leeroy %s when nothing is being planned",
    (args) => {
      expect(leeroy(args).out).toContain('"decision":"block"');
      expect(status()).toBe("");
    },
  );

  it("lock every edit but the plan's, and show it", () => {
    const plan = start();
    expect(status()).toContain("LEEROY PLANNING");
    expect(edit(plan).code).toBe(0);
    expect(edit(join(project, "a.ts"))).toMatchObject({ code: 2 });
    expect(edit(join(dirname(plan), "../a.ts")).code).toBe(2);
    expect(edit(join(project, ".leeroy/locked/s1")).code).toBe(2);
    expect(tool("Bash", { command: "rm -r .leeroy" }).code).toBe(2);
    expect(tool("Monitor", { command: "rm -r .leeroy" }).code).toBe(2);
    expect(tool("Bash", { command: "git status" }).code).toBe(0);
    expect(tool("Read", { file_path: "a.ts" }).code).toBe(0);
    expect(tool("NotebookEdit", { notebook_path: "a" }).code).toBe(2);
    expect(tool("EnterPlanMode", {}).code).toBe(2);
    expect(tool("mcp__x__publish_version", {}).code).toBe(2);
    expect(tool("mcp__x__search_docs", {}).code).toBe(0);
    expect(tool("SomeFutureTool", {}).code).toBe(2);
  });

  it("let a subagent hand back its report, and the task list change", () => {
    start();
    expect(tool("Agent", { prompt: "x" }).code).toBe(0);
    expect(tool("SubagentHandback", { message: "x" }).code).toBe(0);
    expect(tool("TaskCreate", { subject: "x" }).code).toBe(0);
  });

  it.each(["jenkins", "Jenkins", "  JENKINS!!! "])(
    "lift the lock on /leeroy %s, once a plan is written",
    (args) => {
      const plan = start();
      expect(leeroy(args).out).toContain('"decision":"block"');
      expect(edit(join(project, "a.ts")).code).toBe(2);

      writeFileSync(plan, "# Plan\n");
      expect(leeroy(args).out).toContain("approved");
      expect(edit(join(project, "a.ts")).code).toBe(0);
      expect(status()).toBe("");
    },
  );

  it.each(["jenkins, but smaller", "cancel, never mind"])(
    "keep the lock and the plan on /leeroy %s",
    (args) => {
      const plan = start();
      writeFileSync(plan, "# Plan\n");
      expect(leeroy(args).out).toContain('"decision":"block"');
      expect(edit(join(project, "a.ts")).code).toBe(2);
      expect(edit(plan).code).toBe(0);
    },
  );

  it("guard the commands that run while a skill loads", () => {
    const load = (command: string) =>
      run(hook("PreSkillShellCommand").command, {
        tool_name: "Bash",
        tool_input: { command },
      }).code;
    expect(load("npm install")).toBe(0);
    start();
    expect(load("npm install")).toBe(2);
    expect(load("git status")).toBe(0);
  });

  it("lock again, with a new plan, when /leeroy is typed again", () => {
    const first = start();
    writeFileSync(first, "# Plan\n");
    leeroy("jenkins");
    const second = start("#78");
    expect(second).not.toBe(first);
    expect(existsSync(first)).toBe(true);
    expect(edit(join(project, "a.ts")).code).toBe(2);
    expect(edit(first).code).toBe(2);
    expect(leeroy("jenkins").out).toContain('"decision":"block"');
  });

  it.each(["cancel", " Cancel. "])(
    "lift the lock without a plan on /leeroy %s, and tell Claude",
    (args) => {
      start();
      const { out } = leeroy(args);
      expect(out).toContain("additionalContext");
      expect(out).toContain("cancelled");
      expect(edit(join(project, "a.ts")).code).toBe(0);
    },
  );

  it("block edits while planning if the script breaks", () => {
    start();
    writeFileSync(join(project, ".claude/hooks/leeroy.ts"), "syntax error(");
    // Any exit code but 0 blocks, with onFailure.
    expect(edit(join(project, "a.ts")).code).not.toBe(0);
  });
});
