import { stdin } from "node:process";

const raw = await new Promise((resolve, reject) => {
  const chunks = [];
  stdin.on("data", (chunk) => chunks.push(chunk));
  stdin.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
  stdin.on("error", reject);
});

let command = "";
try {
  command = String(JSON.parse(raw || "{}").command ?? "");
} catch {
  command = "";
}

const paid =
  /\bfal(\.run|\.ai)?\b/i.test(command) ||
  /\bseedance\b/i.test(command) ||
  /\bseedream\b/i.test(command) ||
  /\bfal-images\b/i.test(command) ||
  /\bFAL_SUBMIT\s*=\s*1\b/.test(command) ||
  /\bdb:(showcase|seed:fal|mock:videos|mock:render)\b/.test(command);

if (paid) {
  process.stdout.write(
    `${JSON.stringify({
      permission: "ask",
      user_message:
        "This command can call fal (a paid API). Approve only if it polls an existing request_id. Deny a new generate/submit.",
      agent_message:
        "Hook requires user approval for fal-related shell commands. Do not resubmit; poll .fal-jobs.json.",
    })}\n`,
  );
  process.exit(0);
}

process.stdout.write(`${JSON.stringify({ permission: "allow" })}\n`);
