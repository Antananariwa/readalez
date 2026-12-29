import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Runs the /leeroy skill's hooks from .claude/settings.json as Claude Code
// does: in a shell, with the event on stdin and CLAUDE_PROJECT_DIR set.

const root = fileURLToPath(new URL("../..", import.meta.url));

interface HookGroup {
  matcher?: string;
  hooks: { command: string }[];
}
const settings = JSON.parse(
  readFileSync(join(root, ".claude/settings.json"), "utf8"),
) as {
  hooks: Record<string, HookGroup[]>;
  statusLine: { command: string };
};

describe("the /leeroy edit lock", () => {
  let project: string;
  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "leeroy-"));
    cpSync(join(root, ".claude/hooks"), join(project, ".claude/hooks"), {
      recursive: true,
    });
  });
  afterEach(() => rmSync(project, { recursive: true, force: true }));

  function run(command: string, input: object, session = "s1") {
    return spawnSync("sh", ["-c", command], {
      input: JSON.stringify({ session_id: session, ...input }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: project },
      encoding: "utf8",
    });
  }

  /** The leeroy.sh command that settings.json runs for this event. */
  function hook(event: string, name: string): string {
    return settings.hooks[event]!.filter(({ matcher }) =>
      new RegExp(`^(${matcher})$`).test(name),
    )
      .flatMap((group) => group.hooks)
      .find(({ command }) => command.includes("leeroy.sh"))!.command;
  }

  const leeroy = (args: string) =>
    run(hook("UserPromptExpansion", "leeroy"), { command_args: args }).stdout;
  const canEdit = (path: string, session?: string, tool = "Write") =>
    run(
      hook("PreToolUse", tool),
      { tool_name: tool, tool_input: { file_path: path } },
      session,
    ).status === 0;
  const badge = () => run(settings.statusLine.command, {}).stdout;

  /** Starts planning, and returns the plan's path as Claude is told it. */
  const start = () => /\/\S+\.md/.exec(leeroy("#101"))![0];

  it("lets only the plan be edited while planning, and shows it", () => {
    const code = join(project, "a.ts");
    expect(canEdit(code)).toBe(true);
    expect(badge()).toBe("");

    const plan = start();
    expect(canEdit(plan)).toBe(true);
    for (const tool of ["Write", "Edit", "NotebookEdit"]) {
      expect(canEdit(code, "s1", tool)).toBe(false);
    }
    expect(canEdit(code, "another session")).toBe(true);
    expect(badge()).toContain("LEEROY PLANNING");
  });

  it("lifts on /leeroy jenkins, once the plan is written", () => {
    const code = join(project, "a.ts");
    expect(leeroy("jenkins")).toContain("Nothing is being planned");

    const plan = start();
    expect(leeroy("jenkins")).toContain("no written plan");
    expect(canEdit(code)).toBe(false);

    writeFileSync(plan, "# Plan\n");
    expect(leeroy("Jenkins!")).toContain("approved");
    expect(canEdit(code)).toBe(true);
    expect(badge()).toBe("");
  });

  it("keeps the lock and the plan when /leeroy says anything else", () => {
    const plan = start();
    expect(leeroy("jenkins, but smaller")).toContain(plan);
    expect(canEdit(join(project, "a.ts"))).toBe(false);
  });

  it("lifts without a plan on /leeroy cancel", () => {
    start();
    expect(leeroy("cancel")).toContain("cancelled");
    expect(canEdit(join(project, "a.ts"))).toBe(true);
  });
});
