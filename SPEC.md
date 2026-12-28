# PROJECT SPEC

EBK is for LA high schoolers who work hard but have nobody at home or
school telling them how college really works. Connected kids get told the
unwritten rules. EBK tells everyone else.

It must beat asking ChatGPT. ChatGPT answers questions. EBK tells students
what they didn't know to ask, then follows up on whether they did it. The
insider lines are the product. Moves come second.

It is not a directory, a career quiz, a chatbot, or a tool that writes or
does the work for students. This version has no login, no database, no
server calls and no AI.

## Screens

1. Start: one plain sentence and one button
2. Setup, under a minute: grade, major (12 placeholders plus "Not sure
   yet"), and where they want to apply: UC, Cal State, private or Ivy,
   community college, not sure. They can pick more than one
3. What you already do: about 40 things to tap, grouped, with search. Each
   one they pick can be marked "1+ year". Tapping gives an instant response
4. Home, in this order:
   - "3 things nobody told you": insider lines for this student. The
     biggest thing on the page. The number changes to match how many real
     lines fit, and the section is hidden when none do
   - Start here: one move, why it fits, first step, time
   - Their plan: To do, Doing, Done
   - Where they stand in four areas, in words: depth in one thing,
     something real to show, helping others, an adult who can vouch for
     them. We can't know that an adult will vouch, so we say who might and
     tell them to ask. No scores or percentages
   - More moves, behind "See more"
5. Move page: insider line, why it fits, first step, smaller step, time,
   cost, deadline, who can apply, pros and cons, official link, last
   checked. Buttons: "I'll do this", "Stuck" (shows the smaller step), "Not
   for me"
6. Check-in: when they return another day, ask about one move: Did it,
   Still on it, Stuck, Dropped it. After "Did it", ask "What do you wish
   you knew before this?" It saves on their device only, and says so

## Picking moves

Plain code in lib/recommend.ts, with tests.

1. Remove closed, wrong grade, wrong school type, done, rejected, blocked
   and unconfirmed moves
2. Rank by biggest gap, then major, then what they already do. Moves that
   fit about equally go in order of which closes sooner
3. Give a reason that names something they tapped

- Start here also skips moves that cost money, are about another major, are
  for a group we didn't ask about, have no dates posted, or open more than
  60 days away. If nothing is left, it shows the first in the list
- If a move is for a group we didn't ask about, say who it's for. Never
  guess
- If something about who can apply is unclear, say "Ask them", with what to
  ask
- SAT moves only show for private colleges or "Not sure yet". UC and Cal
  State don't use SAT scores for admission
- Never score grades. Suggest classes to ask about only once we have an
  official source for them
- Ask what gets in the way only when a move needs it: works, watches
  siblings, no ride, can't pay fees, no laptop, no one to ask
- Say "strengthens your application", never "gets you in"

## Content

data/content.json holds everything, linked by ID. The majors are a SAMPLE
list until we load a real dataset.

- I write the insider lines. Each has text, who it applies to, a source
  link and the date it was checked. Placeholders are marked SAMPLE and only
  show in DEMO
- Every move is checked on its official page: link, dates, closing time,
  cost and who can apply. With no closing time on the page, say "check the
  time". With no dates yet, say so and say what to ask them
- A move whose facts weren't confirmed has confirmed: false and never shows
- Times are Los Angeles time
- Never invent programs, deadlines, statistics, quotes or testimonials

## DEMO

NEXT_PUBLIC_DEMO=1 at build time shows SAMPLE lines and AI placeholders.
The live site runs with it off, and there are no dead buttons.

AI placeholders: lib/ai/ has organizeExperiences(text) and
explainFit(profile, move). Both return fixed sample data. "Type it" and
"Add a resume" show the sample with a "Demo, not real AI" label, then a
confirm screen where the student can edit.

## Look

An older student from your school marked up the official handbook and handed
it to you.

- White background, near-black text, and one accent: highlighter yellow,
  used only on insider lines, like a stroke behind the words
- Headings in Bricolage Grotesque, body in Public Sans, with a big size
  difference. Left-aligned
- Separate things with space, thin lines and type size, not cards.
  Different sections have different layouts
- Small corner radius, almost no shadows, nothing that looks like default
  shadcn/ui
- No gradients, purple, glass, blobs, emojis, sparkles, icons in circles,
  three-card rows, pill badges everywhere, fake stats, progress rings,
  confetti or fade-ins

Writing: short and plain, like a smart older cousin. No "unlock",
"empower", "journey", "elevate" or "not just X but Y". Buttons say what
they do.

## Devices and saving

- Phone: one column. From 1024px: two columns, with the insider lines and
  Start here both visible on a 1366x768 laptop without scrolling
- Works with keyboard and touch, readable contrast, light enough for a slow
  Chromebook
- Saved in localStorage and checked on load. "Save my progress" makes a
  link with choice IDs only, after the #. No typed text in it
- "Delete my info" clears everything
- My name, and the name of any teacher or high school, never appear in the
  app. Colleges and programs are fine

## Later

- Real AI: students type bullet points or add a resume, and AI organizes
  what they did. It never writes for them or invents anything
  - Plain code reads the file on their device and removes the emails and
    phone numbers it finds. The file is never uploaded or saved
  - A server step sends the text to Claude, with the key kept private.
    Gemini's API terms don't allow apps for people under 18
  - Needs first: 13 or older, a clear "AI reads this" note, text and
    request limits, a spending cap, a privacy page, and a review by someone
    who knows child privacy law. Made-up resumes only until then
- A real dataset of college majors, and of schools (data/schools.json)
- A scheduled job that rechecks official pages and only sends me what is
  new or looks wrong
- Sharing "What do you wish you knew" answers, once there is a safe way
- Accounts and reminders
