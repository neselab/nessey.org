# How to publish on nessey.org

This repository is public. Anyone can read a pull request or a branch before it is merged. Open a pull request only when the piece is ready to be public. Keep early drafts, and work under review, out of the repository until then.

Use your own coding agent. [AGENTS.md](AGENTS.md) tells it how to publish on this site. Claude Code reads it through `CLAUDE.md`. Codex, Cursor and most other agents read `AGENTS.md` directly.

## A post

1. Open this repository in your agent.
2. Give it your draft, your images and the authors. For example, "Publish this as a post on nessey.org" with the draft attached.
3. Read what it wrote and answer its questions.
4. Let it open a pull request.
5. Another lab member reviews and merges it. The merge publishes it.

## A research item

Do the same. Say that it is a paper, a tool or a dataset, and give the title, the authors, the venue and the links.

## Yourself

Do the same with your name, your role, and one or two sentences about you.

## A fix to something already published

Ask your agent to make the change, or edit the file in `src/content/` yourself, and open a pull request.

## Without an agent

Write the file in `src/content/` by hand. The front matter fields are listed in [AGENTS.md](AGENTS.md). Run `npm run build` before you open the pull request.
