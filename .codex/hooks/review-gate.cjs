const { spawnSync } = require("node:child_process");
const { resolve } = require("node:path");

const root = resolve(__dirname, "../..");
const restricted = /(?:\.(?:woff2?|ttf|ttc|otf|eot|dfont|p12|pfx|key|pem)$|(?:^|\/)\.env(?:\.|$))/i;
const fontArchive = /(?:cabinet.?grotesk|thunder|off.?bit).*\.zip$/i;
const secretPattern = "(-----BEGIN ([A-Z]+ )*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-proj-[A-Za-z0-9_-]{30,}|AKIA[A-Z0-9]{16})";

function git(args) {
  return spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 2000,
    windowsHide: true,
  });
}

function warn(message) {
  process.stdout.write(JSON.stringify({ systemMessage: `WORKSHOP: ${message}` }) + "\n");
}

const staged = git(["diff", "--cached", "--name-only", "--diff-filter=ACMRT", "-z"]);
if (staged.status !== 0) {
  warn("Could not inspect the Git index. Verify staged files and the external review gate manually.");
} else {
  const files = staged.stdout.split("\0").filter(Boolean);
  if (files.length) {
    const restrictedCount = files.filter((file) =>
      file !== ".env.example" && (restricted.test(file) || fontArchive.test(file)),
    ).length;
    // Count matches; never print matching contents or filenames.
    const secrets = git(["--literal-pathspecs", "grep", "--cached", "-I", "-l", "-z", "-E", "-e", secretPattern, "--", ...files]);
    const findings = [];
    if (restrictedCount) findings.push(`${restrictedCount} staged restricted font or credential file(s)`);
    if (secrets.status === 0) findings.push(`${secrets.stdout.split("\0").filter(Boolean).length} staged file(s) matching credential patterns`);
    if (secrets.status !== 0 && secrets.status !== 1) findings.push("staged secret-pattern scan unavailable");
    const result = findings.length ? findings.join("; ") + ". " : "";
    warn(result + "Review the staged changes and required evidence before the external approval gate. This check does not authorize a commit, push or deployment.");
  }
}
