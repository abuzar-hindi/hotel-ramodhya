import readline from "node:readline";

export function parseCliArgs(argv: string[]): {
  email?: string;
  name?: string;
  role?: string;
  hasPasswordFlag: boolean;
} {
  let email: string | undefined;
  let name: string | undefined;
  let role: string | undefined;
  let hasPasswordFlag = false;
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--password" || arg.startsWith("--password=")) {
      hasPasswordFlag = true;
    } else if (arg === "--email" && argv[i + 1]) {
      email = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--email=")) {
      email = arg.slice("--email=".length);
    } else if (arg === "--name" && argv[i + 1]) {
      name = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--name=")) {
      name = arg.slice("--name=".length);
    } else if (arg === "--role" && argv[i + 1]) {
      role = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--role=")) {
      role = arg.slice("--role=".length);
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    }
  }

  if (!email && positional[0]) {
    email = positional[0];
  }
  if (!name && positional[1]) {
    name = positional.slice(1).join(" ");
  }

  return { email, name, role, hasPasswordFlag };
}

let nonTtyLinesPromise: Promise<string[]> | null = null;
let nonTtyLineIndex = 0;

function readAllNonTtyLines(): Promise<string[]> {
  if (!nonTtyLinesPromise) {
    nonTtyLinesPromise = new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        terminal: false,
      });
      const lines: string[] = [];
      rl.on("line", (line) => lines.push(line));
      rl.on("close", () => resolve(lines));
    });
  }
  return nonTtyLinesPromise;
}

export async function promptHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    process.stdout.write(question);
    const lines = await readAllNonTtyLines();
    const answer = lines[nonTtyLineIndex] ?? "";
    nonTtyLineIndex += 1;
    process.stdout.write("\n");
    return answer;
  }

  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";
    const onData = (char: string) => {
      if (char === "\u0003") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        reject(new Error("Cancelled by user."));
        return;
      }
      if (char === "\r" || char === "\n") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(value);
        return;
      }
      if (char === "\u007f" || char === "\b") {
        if (value.length > 0) {
          value = value.slice(0, -1);
          process.stdout.write("\b \b");
        }
        return;
      }
      value += char;
      process.stdout.write("*");
    };

    stdin.on("data", onData);
  });
}

export function validateAdminPassword(password: string): string | null {
  if (password.length < 10) {
    return "Password must be at least 10 characters long.";
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  return null;
}
