# Publishing on nessey.org with your agent

This file is for the coding agent a lab member uses (Claude Code, Codex, Cursor or any other). It says how to turn what the member gives you into a published post, research item or profile on nessey.org.

The member owns the ideas, the claims and the wording. You handle the form. Follow every rule below.

## Public repository

This repository is public. Anyone can read a branch or a pull request before it is merged. Do not push a branch or open a pull request until the member says the piece is ready to be public. Never put unpublished results, reviewer comments or work under anonymous review into a commit before then.

## How publishing works

1. Make a branch from `main`.
2. Write or edit the content file (see "Where content goes").
3. Put any images in `public/media/<slug>/`.
4. Run `npm run build`. It must pass. A wrong front matter field fails the build.
5. Commit, push and open a pull request into `main`. Use the pull request template.
6. Another lab member reviews and merges it. A merge into `main` publishes the site.

A check builds every pull request. Do not merge your own pull request unless the member tells you to.

## Scope

- For content work, create or edit files only in `src/content/` and `public/media/`.
- Do not change the design, layout, scripts, artwork or settings unless the member asks for that change in plain words.
- Do not delete or rewrite someone else's post unless the member asks for that.

## Where content goes

The slug is the title in lower case with hyphens, at most 60 characters. If a file with that slug exists and is a different piece, add a short suffix.

### A post: `src/content/writing/<slug>.md`

```yaml
---
title: At most 80 characters, sentence case
date: 2026-12-04
authors: [First Last, First Last]
topic: agents            # one of agents, access-control, verification, environments, lab
summary: One or two plain sentences, at most 220 characters
note: 8                  # field note number
---
```

- `note` is the field note number. Read the existing posts, find the highest `note`, and use the next number.
- If the member gives no date, use today's date.
- If the member gives no summary, build one from the member's own sentences.
- `draft: true` keeps a post off the site. Use it only when the member asks.

### A research item: `src/content/research/<slug>.md`

A paper, a tool or a dataset.

```yaml
---
title: At most 140 characters
date: 2026-12-04
authors: [First Last, First Last]
area: agents             # one of agents, access-control, verification
summary: At most 280 characters
venue: Optional, for example a conference name and year
paper: Optional full URL
code: Optional full URL
---
```

### A lab member: `src/content/people/<slug>.md`

```yaml
---
name: First Last
role: PhD student
order: 10                # lower numbers come first on the People page
link: Optional full URL
---

One or two sentences about the person.
```

## Keep the member's work intact

- Keep the member's claims, numbers, results, names, terms, citations and conclusions exactly as given. Do not add facts. Do not make a claim stronger or weaker.
- Fix spelling, grammar and punctuation. Leave the wording and the voice alone.
- Do not add an introduction, a conclusion, a summary section or a call to action that the member did not write.
- Do not add emphasis, emoji or exclamation marks.
- If you cannot finish without guessing something important (the title, the authors, the topic, what a figure shows), ask the member. Do not guess.

## Form

### Structure

- Do not repeat the title in the body. The page prints it from the front matter.
- Start the body with a plain paragraph. The site sets its first letter as a large initial, so the body must not start with a heading, a list, an image or a quote.
- Use `##` for sections and `###` for sub-sections. Never use `#`. Never skip a level.
- Write headings in sentence case with no full stop at the end.
- Keep paragraphs short. Split a paragraph that runs past about six sentences at a natural break.

### Text

- Keep one spelling for each term through the piece. Use the spelling the member uses most.
- Use curly quotes and a real apostrophe in prose. Use straight quotes inside code.
- Write numbers and units as the member wrote them.
- Expand an abbreviation the first time it appears, if the member did not.

### Links, images and code

- Give every link descriptive text. Never leave a bare URL in a sentence.
- Images go in `public/media/<slug>/`. Refer to them as `/media/<slug>/<file>`.
- Every image needs alt text that says what the image shows. If the member gave none, write it from the caption or the nearby text, and tell the member.
- Put a caption on its own line in italics directly under the image.
- Put code in fenced blocks with a language name, for example `python`.
- Use Markdown tables for tables. Keep them narrow.

## Before you open the pull request

- `npm run build` passes.
- The front matter matches the fields above.
- You changed only the files the task needs.
- Tell the member what you wrote and list any question you have for them.

## Look at it locally

```sh
npm install
npm run dev
```

The site runs at http://localhost:4321.
