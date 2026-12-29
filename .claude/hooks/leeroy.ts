// The /leeroy skill's edit lock (#170), a copy of plan mode's: from /leeroy
// until the owner approves the plan, Claude can read, and write one file, the
// plan. .claude/settings.json runs this script, with one of three arguments:
//
// - command: /leeroy was typed. Locks the session, or unlocks it on
//   "/leeroy jenkins", the approval, and on "/leeroy cancel".
// - guard: Claude is about to use a tool, or a skill to run a command as it
//   loads. Blocks it unless it only reads.
// - status: prints the status line while the session is locked.
//
// A locked session has a file in .leeroy/locked/, named by its ID, holding its
// plan's path. settings.json skips this script while that folder is absent,
// and blocks the action if the script fails.
//
// The lock is there to catch mistakes, not an attacker. It refuses any shell
// command it can't tell is read-only.

import {
  mkdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

/**
 * Tools that read, talk to the owner or a subagent, or only act through other
 * tools. From https://code.claude.com/docs/en/tools-reference and the tools
 * a session listed.
 */
const READING_TOOLS = new Set([
  "Agent",
  "AskUserQuestion",
  "CronList",
  "FetchInboxMessage",
  "Glob",
  "Grep",
  "LSP",
  "ListAgents",
  "ListMcpResourcesTool",
  "McpTaskCheck",
  "PushNotification",
  "Read",
  "ReadMcpResourceTool",
  "ReadNotifications",
  "ReportFindings",
  "SendMessage",
  "SendUserFile",
  "Skill",
  "SubagentHandback",
  "TaskCreate",
  "TaskGet",
  "TaskList",
  "TaskStop",
  "TaskUpdate",
  "TodoWrite",
  "ToolSearch",
  "WaitForMcpServers",
  "WebFetch",
  "WebSearch",
]);

/** An MCP tool whose own name starts with a reading verb. */
const READING_MCP = /^mcp__.+__(get|list|read|search|describe|guide)(_|$)/;

const SAFE_REDIRECT = /^(?:&>|[012]?>)\s*\/dev\/null(?=[\s;|&]|$)|^2>&1/;

/**
 * Splits a command line into its simple commands, each a list of words.
 * Returns a string, the reason, for syntax that can write a file or run a
 * command this can't see.
 */
function split(line: string): string[][] | string {
  const commands: string[][] = [[]];
  let word: string | null = null;
  let quote = "";
  const endWord = () => {
    if (word !== null) commands.at(-1)!.push(word);
    word = null;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (quote === "'") {
      if (c === "'") quote = "";
      else word += c;
      continue;
    }
    if (c === "`" || (c === "$" && line[i + 1] === "(")) {
      return "it has a command substitution";
    }
    if (c === "\\") {
      i++;
      if (line[i] !== "\n") word = (word ?? "") + (line[i] ?? "");
      continue;
    }
    if (quote === '"') {
      if (c === '"') quote = "";
      else word += c;
      continue;
    }
    const redirect =
      word === null || /^[012]$/.test(word)
        ? SAFE_REDIRECT.exec((word ?? "") + line.slice(i))
        : null;
    if (redirect) {
      i += redirect[0].length - (word ?? "").length - 1;
      word = null;
    } else if (c === "'" || c === '"') {
      quote = c;
      word ??= "";
    } else if (c === ">") {
      return "it redirects output to a file";
    } else if (c === "<" && line[i + 1] === "<") {
      return "it has a here-document";
    } else if ("(){}".includes(c)) {
      return "it has unquoted brackets";
    } else if (";|&\n".includes(c)) {
      endWord();
      commands.push([]);
    } else if (/\s/.test(c)) {
      endWord();
    } else {
      word = (word ?? "") + c;
    }
  }
  if (quote) return "it has an unclosed quote";
  endWord();
  return commands.filter((words) => words.length > 0);
}

/** Commands that only read, with the arguments that make them write or run. */
const READING_COMMANDS: Record<string, RegExp | null> = {
  basename: null,
  cat: null,
  cd: null,
  comm: null,
  cut: null,
  diff: null,
  dirname: null,
  echo: null,
  find: /^-(delete|exec|execdir|fls|fprint.*|ok|okdir)$/,
  // The dev container's grep can be ugrep, which has these.
  grep: /^--(filter|pager|save-config|view)/,
  head: null,
  jq: null,
  ls: null,
  nl: null,
  printf: null,
  pwd: null,
  realpath: null,
  sort: /^(-[a-zA-Z]*o|--o|--compress-program)/,
  stat: null,
  tail: null,
  tr: null,
  true: null,
  // A second file name is where uniq writes.
  uniq: /^[^-]/,
  wc: null,
};

const READING_GIT = new Set([
  "blame",
  "cat-file",
  "describe",
  "diff",
  "grep",
  "log",
  "ls-files",
  "ls-tree",
  "merge-base",
  "rev-list",
  "rev-parse",
  "shortlog",
  "show",
  "status",
]);

const READING_GH: Record<string, RegExp> = {
  issue: /^(list|status|view)$/,
  label: /^list$/,
  pr: /^(checks|diff|list|status|view)$/,
  release: /^(list|view)$/,
  repo: /^view$/,
  run: /^(list|view)$/,
  search: /./,
};

function gitReads(args: string[]): boolean {
  let rest = args;
  while (rest[0] === "-C" || rest[0] === "--no-pager") {
    rest = rest.slice(rest[0] === "-C" ? 2 : 1);
  }
  const [command = "", ...options] = rest;
  if (command === "fetch") {
    return options.every((o) => ["-q", "--quiet", "origin"].includes(o));
  }
  if (command === "branch") {
    return options.every((o) =>
      /^(-[arv]+|--all|--list|--remotes|--show-current)$/.test(o),
    );
  }
  return (
    READING_GIT.has(command) &&
    !options.some((o) => /^(--output|--ext-diff|--open-files|-O)/.test(o))
  );
}

function ghReads([group = "", command = "", ...options]: string[]): boolean {
  if (group === "api") {
    // Any of these sends something other than a plain GET.
    return ![command, ...options].some((o) =>
      /^(-[a-zA-Z]*[XfF]|--(method|field|raw-field|input))/.test(o),
    );
  }
  return READING_GH[group]?.test(command) ?? false;
}

function curlReads(args: string[]): boolean {
  return args.every(
    (arg, i) =>
      /^(-[sSLfI]+|-m|--max-time|https?:\/\/.*)$/.test(arg) ||
      (/^\d+$/.test(arg) && /^(-m|--max-time)$/.test(args[i - 1] ?? "")),
  );
}

/** Printing lines by number, as in `sed -n '10,20p' file`. */
function sedReads([flag, script = "", ...files]: string[]): boolean {
  return (
    flag === "-n" &&
    /^[\d,$]+p(;[\d,$]+p)*$/.test(script) &&
    !files.some((file) => file.startsWith("-"))
  );
}

/** Why a shell command may do more than read, or null if it only reads. */
export function whyNotReadOnly(line: string): string | null {
  const commands = split(line);
  if (typeof commands === "string") return commands;
  for (const [name = "", ...args] of commands) {
    const reads =
      name === "git"
        ? gitReads(args)
        : name === "gh"
          ? ghReads(args)
          : name === "curl"
            ? curlReads(args)
            : name === "sed"
              ? sedReads(args)
              : Object.hasOwn(READING_COMMANDS, name) &&
                !args.some((arg) => READING_COMMANDS[name]?.test(arg));
    if (!reads) {
      return `\`${[name, ...args].join(" ").slice(0, 80)}\` isn't on the read-only list`;
    }
  }
  return null;
}

interface HookInput {
  session_id: string;
  cwd?: string;
  command_args?: string;
  tool_name?: string;
  tool_input?: { command?: string; file_path?: string };
}

/** What to print, and the exit code: 2 blocks a tool call. */
interface Result {
  out?: object | string;
  err?: string;
}

function main(event: string, input: HookInput, project: string): Result {
  const folder = join(project, ".leeroy");
  const locks = join(folder, "locked");
  const session = input.session_id.replace(/[^\w-]/g, "");
  const lock = join(locks, session);
  const plan = readIfThere(lock);
  const unlock = () => {
    rmSync(lock, { force: true });
    try {
      rmdirSync(locks);
    } catch {
      // Another session is planning, or none was.
    }
  };

  if (event === "command") {
    const args = (input.command_args ?? "").trim().toLowerCase();
    const word = /^(jenkins|cancel)\b/.exec(args)?.[1];
    if (word) {
      if (plan === null) return stop("Nothing is being planned.");
      if (args.replace(/[.!]+$/, "") !== word) {
        return stop(
          `Nothing changed: "/leeroy ${word}" takes no other words. Send the rest as a message first.`,
        );
      }
      if (word === "cancel") {
        unlock();
        return context("The owner cancelled planning. Edits are unlocked.");
      }
      if (!readIfThere(plan)?.trim()) {
        return stop(
          `There's no written plan to approve yet. Ask for the plan first, or type "/leeroy cancel" to unlock edits without one.`,
        );
      }
      unlock();
      return context(
        `The owner approved the plan in ${plan}. Edits are unlocked. Start the work.`,
      );
    }
    const time = new Date().toISOString().replace(/[:.]/g, "-");
    const path = join(folder, `${time}-${session.slice(0, 8)}.md`);
    mkdirSync(locks, { recursive: true });
    writeFileSync(lock, path);
    return context(
      `Edits are locked. The plan file is ${path}, the only file you can write until the owner approves the plan.`,
    );
  }

  if (plan === null) return {};

  if (event === "guard") {
    const { tool_name: tool = "", tool_input: args = {} } = input;
    if (READING_TOOLS.has(tool) || READING_MCP.test(tool)) return {};
    let why = `${tool} isn't on the list of tools that only read`;
    if (tool === "Bash" || tool === "Monitor") {
      const reason = whyNotReadOnly(args.command ?? "");
      if (reason === null) return {};
      why = `${reason}. Use simple read-only commands, one at a time if needed`;
    } else if (tool === "Write" || tool === "Edit") {
      const path = resolve(input.cwd ?? project, args.file_path ?? "");
      if (path === plan) return {};
      why = `${path} isn't the plan file`;
    }
    return {
      err: `Blocked while planning with /leeroy: ${why}. Only ${plan} can be written until the owner approves the plan.`,
    };
  }

  // Bold black on yellow, then plain text.
  return {
    out: `\u001B[1;30;43m LEEROY PLANNING \u001B[0m edits locked · "/leeroy jenkins" approves the plan · "/leeroy cancel" stops`,
  };
}

/** Tells the owner why, and doesn't send the command to Claude. */
function stop(reason: string): Result {
  return { out: { decision: "block", reason } };
}

/** Sends the command to Claude, with this added. */
function context(additionalContext: string): Result {
  const hookEventName = "UserPromptExpansion";
  return { out: { hookSpecificOutput: { hookEventName, additionalContext } } };
}

function readIfThere(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

if (import.meta.main) {
  const { out, err } = main(
    process.argv[2] ?? "",
    JSON.parse(readFileSync(0, "utf8")) as HookInput,
    process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
  );
  if (out) console.log(typeof out === "string" ? out : JSON.stringify(out));
  if (err) {
    console.error(err);
    process.exitCode = 2;
  }
}
