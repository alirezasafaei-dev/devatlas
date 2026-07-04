import { describe, expect, it } from "vitest";

import { generateCommitMessage, gitStatus, gitDiff } from "../runtime/git.js";
import type { GitFileChange } from "../runtime/git.js";

describe("gitStatus", () => {
  it("should return valid status structure", () => {
    const status = gitStatus();
    expect(status).toHaveProperty("ahead");
    expect(status).toHaveProperty("behind");
    expect(status).toHaveProperty("dirty");
    expect(status).toHaveProperty("branch");
    expect(status).toHaveProperty("gitAvailable");
    expect(typeof status.ahead).toBe("number");
    expect(typeof status.behind).toBe("number");
    expect(typeof status.dirty).toBe("boolean");
    expect(typeof status.branch).toBe("string");
    expect(typeof status.gitAvailable).toBe("boolean");
  });

  it("should detect current branch", () => {
    const status = gitStatus();
    if (status.gitAvailable) {
      expect(status.branch).not.toBe("");
      expect(status.branch).not.toBe("unknown");
    }
  });
});

describe("gitDiff", () => {
  it("should return diff structure", () => {
    const diff = gitDiff();
    expect(diff).toHaveProperty("files");
    expect(diff).toHaveProperty("totalAdditions");
    expect(diff).toHaveProperty("totalDeletions");
    expect(Array.isArray(diff.files)).toBe(true);
    expect(typeof diff.totalAdditions).toBe("number");
    expect(typeof diff.totalDeletions).toBe("number");
  });
});

describe("generateCommitMessage", () => {
  it("should generate message for added files", () => {
    const files: GitFileChange[] = [
      { path: "new.ts", status: "added", additions: 10, deletions: 0 },
      { path: "another.ts", status: "untracked", additions: 5, deletions: 0 },
    ];
    const msg = generateCommitMessage(files);
    expect(msg).toContain("feat");
    expect(msg).toContain("add 2 files");
  });

  it("should generate message for modified files", () => {
    const files: GitFileChange[] = [
      { path: "a.ts", status: "modified", additions: 3, deletions: 1 },
    ];
    const msg = generateCommitMessage(files);
    expect(msg).toContain("chore");
    expect(msg).toContain("update 1 file");
  });

  it("should generate message for deleted files", () => {
    const files: GitFileChange[] = [
      { path: "old.ts", status: "deleted", additions: 0, deletions: 20 },
    ];
    const msg = generateCommitMessage(files);
    expect(msg).toContain("refactor");
    expect(msg).toContain("remove 1 file");
  });

  it("should generate message for mixed changes", () => {
    const files: GitFileChange[] = [
      { path: "new.ts", status: "added", additions: 10, deletions: 0 },
      { path: "mod.ts", status: "modified", additions: 3, deletions: 1 },
      { path: "del.ts", status: "deleted", additions: 0, deletions: 20 },
    ];
    const msg = generateCommitMessage(files);
    expect(msg).toContain("chore");
    expect(msg).toContain("add 1 file");
    expect(msg).toContain("update 1 file");
    expect(msg).toContain("remove 1 file");
  });

  it("should handle empty file list", () => {
    const msg = generateCommitMessage([]);
    expect(msg).toBe("chore: no changes");
  });
});
