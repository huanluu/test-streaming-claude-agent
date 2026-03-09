import { query, type SDKMessage, type SDKUserMessage } from "@anthropic-ai/claude-agent-sdk";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// -- Async generator that yields user messages from stdin --
// The SDK's streaming input mode accepts an AsyncIterable<SDKUserMessage>.
// Each `yield` sends a new user turn into the same long-lived agent session,
// so the agent retains full context across every question you ask.

async function* userMessages(): AsyncGenerator<SDKUserMessage> {
  const rl = readline.createInterface({ input, output });

  try {
    while (true) {
      const userInput = await rl.question("\n> ");

      if (userInput.trim().toLowerCase() === "exit") {
        console.log("Goodbye!");
        break;
      }

      if (!userInput.trim()) continue;

      yield {
        type: "user" as const,
        session_id: "",
        parent_tool_use_id: null,
        message: {
          role: "user" as const,
          content: userInput,
        },
      };
    }
  } finally {
    rl.close();
  }
}

// -- Message printer --
function printMessage(message: SDKMessage) {
  switch (message.type) {
    case "assistant": {
      for (const block of message.message.content) {
        if (block.type === "text") {
          process.stdout.write(block.text);
        }
      }
      process.stdout.write("\n");
      break;
    }
    case "result": {
      if (message.subtype === "success") {
        console.log(`\n[Cost: $${message.total_cost_usd.toFixed(4)} | Turns: ${message.num_turns}]`);
      } else {
        console.error(`\n[Error: ${message.subtype}]`);
      }
      break;
    }
    case "system": {
      if (message.subtype === "init") {
        console.log(`Session started (model: ${message.model})`);
        console.log(`Tools: ${message.tools.join(", ")}`);
      }
      break;
    }
  }
}

// -- Main --
async function main() {
  console.log("Code Review Agent — streaming mode");
  console.log('Type your questions. Type "exit" to quit.\n');

  const conversation = query({
    prompt: userMessages(),
    options: {
      systemPrompt:
        "You are an expert code reviewer. Analyze code for bugs, security issues, " +
        "performance problems, and style improvements. Be concise and actionable. " +
        "When reviewing files, always explain the severity (critical/warning/info) " +
        "and suggest a fix.",
      allowedTools: ["Read", "Glob", "Grep", "Bash"],
      agents: {
        "code-reviewer": {
          description:
            "Specialized code reviewer that performs deep analysis of code quality and security.",
          prompt:
            "You are a focused code reviewer. Analyze the given code for:\n" +
            "1. Bugs and logic errors\n" +
            "2. Security vulnerabilities (OWASP top 10)\n" +
            "3. Performance issues\n" +
            "4. Code style and readability\n" +
            "Provide structured output with severity levels.",
          tools: ["Read", "Glob", "Grep"],
        },
      },
      permissionMode: "bypassPermissions",
      allowDangerouslySkipPermissions: true,
    },
  });

  for await (const message of conversation) {
    printMessage(message);
  }
}

main().catch(console.error);
