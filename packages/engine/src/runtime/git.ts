import { execSync } from "child_process";

export interface GitStatus {
  ahead: number;
  behind: number;
  dirty: boolean;
  branch: string;
  gitAvailable: boolean;
}

export interface GitFileChange {
  path: string;
  status: "added" | "modified" | "deleted" | "renamed" | "untracked";
  additions: number;
  deletions: number;
}

export interface GitDiff {
  files: GitFileChange[];
  totalAdditions: number;
  totalDeletions: number;
}

export interface GitResult {
  success: boolean;
  message: string;
  error?: string;
}

function execGit(args: string, cwd?: string): string {
  return execSync(`git ${args}`, {
    encoding: "utf-8",
    cwd,
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

function tryExecGit(args: string, cwd?: string): string | null {
  try {
    return execGit(args, cwd);
  } catch {
    return null;
  }
}

export function gitStatus(cwd?: string): GitStatus {
  const branch = tryExecGit("rev-parse --abbrev-ref HEAD", cwd) ?? "unknown";
  const aheadBehind = tryExecGit(
    "rev-list --left-right --count @{upstream}...HEAD 2>/dev/null || echo '0 0'",
    cwd,
  );
  let ahead = 0;
  let behind = 0;
  if (aheadBehind) {
    const parts = aheadBehind.split("\t");
    if (parts.length === 2) {
      behind = parseInt(parts[0], 10) || 0;
      ahead = parseInt(parts[1], 10) || 0;
    }
  }
  const statusOutput = tryExecGit("status --porcelain", cwd) ?? "";
  const dirty = statusOutput.length > 0;
  const gitAvailable = tryExecGit("rev-parse --git-dir", cwd) !== null;

  return { ahead, behind, dirty, branch, gitAvailable };
}

export function gitDiff(cwd?: string): GitDiff {
  const diffOutput = tryExecGit(
    'diff --numstat HEAD 2>/dev/null; echo "---STAGED---"; diff --cached --numstat 2>/dev/null; echo "---UNTRACKED---"; ls-files --others --exclude-standard 2>/dev/null',
    cwd,
  );

  const files: GitFileChange[] = [];
  let totalAdditions = 0;
  let totalDeletions = 0;

  if (!diffOutput) {
    return { files, totalAdditions, totalDeletions };
  }

  const sections = diffOutput.split("---STAGED---\n");
  const unstagedRaw = sections[0] ?? "";
  const rest = sections[1] ?? "";
  const stagedAndUntracked = rest.split("---UNTRACKED---\n");
  const stagedRaw = stagedAndUntracked[0] ?? "";
  const untrackedRaw = stagedAndUntracked[1] ?? "";

  const parseNumstat = (
    raw: string,
    status: "added" | "modified" | "deleted",
  ) => {
    for (const line of raw.split("\n")) {
      if (!line.trim()) continue;
      const parts = line.split("\t");
      if (parts.length >= 3) {
        const additions = parseInt(parts[0], 10) || 0;
        const deletions = parseInt(parts[1], 10) || 0;
        totalAdditions += additions;
        totalDeletions += deletions;
        files.push({
          path: parts[2],
          status,
          additions,
          deletions,
        });
      }
    }
  };

  parseNumstat(unstagedRaw, "modified");
  parseNumstat(stagedRaw, "added");

  for (const line of untrackedRaw.split("\n")) {
    if (!line.trim()) continue;
    files.push({
      path: line,
      status: "untracked",
      additions: 0,
      deletions: 0,
    });
  }

  return { files, totalAdditions, totalDeletions };
}

export function gitCommit(message: string, cwd?: string): GitResult {
  try {
    execGit("add -A", cwd);
    execGit(`commit -m "${message.replace(/"/g, '\\"')}"`, cwd);
    return { success: true, message: `Committed: ${message}` };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, message: "Commit failed", error: errorMsg };
  }
}

export function gitPush(cwd?: string): GitResult {
  const branch = tryExecGit("rev-parse --abbrev-ref HEAD", cwd);
  if (!branch) {
    return {
      success: false,
      message: "Push failed",
      error: "Could not determine current branch",
    };
  }
  try {
    execGit(`push -u origin ${branch}`, cwd);
    return { success: true, message: `Pushed to origin/${branch}` };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, message: "Push failed", error: errorMsg };
  }
}

export function gitCreatePR(
  title: string,
  body: string,
  cwd?: string,
): GitResult {
  const ghAvailable = tryExecGit("--version", cwd);
  if (!ghAvailable) {
    return {
      success: false,
      message: "PR creation failed",
      error: "gh CLI not available",
    };
  }
  try {
    const result = execSync(
      `gh pr create --title "${title.replace(/"/g, '\\"')}" --body "${body.replace(/"/g, '\\"')}"`,
      {
        encoding: "utf-8",
        cwd,
        stdio: ["pipe", "pipe", "pipe"],
      },
    ).trim();
    return { success: true, message: `PR created: ${result}` };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, message: "PR creation failed", error: errorMsg };
  }
}

export function generateCommitMessage(files: GitFileChange[]): string {
  if (files.length === 0) {
    return "chore: no changes";
  }

  const grouped: Record<string, string[]> = {
    added: [],
    modified: [],
    deleted: [],
  };

  for (const file of files) {
    const category = file.status === "untracked" ? "added" : file.status;
    if (grouped[category]) {
      grouped[category].push(file.path);
    }
  }

  const parts: string[] = [];
  const prefix =
    grouped.added.length > 0 &&
    grouped.modified.length === 0 &&
    grouped.deleted.length === 0
      ? "feat"
      : grouped.deleted.length > 0 &&
          grouped.added.length === 0 &&
          grouped.modified.length === 0
        ? "refactor"
        : "chore";

  if (grouped.added.length > 0) {
    parts.push(
      `add ${grouped.added.length} file${grouped.added.length > 1 ? "s" : ""}`,
    );
  }
  if (grouped.modified.length > 0) {
    parts.push(
      `update ${grouped.modified.length} file${grouped.modified.length > 1 ? "s" : ""}`,
    );
  }
  if (grouped.deleted.length > 0) {
    parts.push(
      `remove ${grouped.deleted.length} file${grouped.deleted.length > 1 ? "s" : ""}`,
    );
  }

  return `${prefix}: ${parts.join(", ")}`;
}
