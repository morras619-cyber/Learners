# Agent canaries: planted mistakes that measure the reviewer agents

Before a reviewer agent is trusted on real content, it reviews `set-1.md` without seeing the
key. The main session compares its verdicts with the key and records the result in `results.md`:

- what it caught;
- what it missed;
- false alarms on the clean items.

**The key is for the main session only.** The key file lives outside this folder, in
`docs/review/agent-canary-key-set-1.md`. Agents are told not to open it, but they technically
could. If an agent quotes the key, its run does not count.

These items are made up for testing. They are not Learners content and are never imported.

When a set has been used many times, write a new set, so the agents cannot learn its answers.
