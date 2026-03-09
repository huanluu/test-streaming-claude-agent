# test-streaming-claude-agent

An interactive code review agent built with the [Claude Agent SDK](https://www.npmjs.com/package/@anthropic-ai/claude-agent-sdk). It uses the SDK's streaming input mode to maintain a long-lived conversational session, so the agent retains full context across questions.

## What it does

- Accepts user prompts from stdin in a REPL loop
- Streams responses from a Claude-powered code review agent
- Reviews code for bugs, security vulnerabilities, performance issues, and style
- Has access to file system tools (`Read`, `Glob`, `Grep`, `Bash`) for analyzing local code
- Supports a sub-agent (`code-reviewer`) for deep, structured code analysis

## Setup

```bash
npm install
```

You need Claude Code installed and authenticated (`claude` CLI must be available on your PATH).

## Usage

```bash
npm start
```

Then type questions at the `>` prompt. Type `exit` to quit.

## Example

```
> Review src/index.ts for security issues
> What are the performance bottlenecks in this project?
> exit
```
