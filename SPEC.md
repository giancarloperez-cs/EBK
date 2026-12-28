# PROJECT SPEC

EBK gives students the resources and know-how that connected kids already
get at home. A short onboarding learns who they are. After that, a
dashboard shows their experiences, real things they could do next, and
what they have decided to do. Mobile first. Everyone here is aiming for
college.

This is a prototype: no login, no database, and no AI inside the app.

The student does the work. We never write it for them.

## Screens

1. Onboarding, kept short: major ("Not sure yet" is a real choice), grade,
   and tapping what they already do from a grouped list with a search box.
   The list includes things students don't think count, such as caring for
   family, translating and church
2. Dashboard, the home screen from then on:
   - Start here: one move, with its first step
   - See more: every other move, which can be filtered by type
   - My plan: what they said yes to, with its status and deadline
   - My experiences: a list they can add to and edit
   - Save my progress: makes their progress link
3. Resource page: what it is, how it fits them, pros and cons, cost, time
   needed, who can apply, deadline, official link and last-checked date.
   Buttons: "I want to do this" and "Not for me"

## Resources

Types: programs, scholarships, free classes, help paying for things (such
as AP exam fees), and self-study (such as studying for an AP exam alone).

Every resource has pros and cons, so students can decide for themselves.
It can also have an insider tip. Tips are supplied by hand, never made up,
and nothing shows when there isn't one.

## Fit

Fit is a suggestion, not a gate. Simple rules in lib/fit.ts compare each
resource with the student's major, grade and experiences, sort the list,
and say why in plain words. A poor match moves down the list and says what
to check, but it stays visible and they can still go for it. Only expired
resources, and ones they marked "Not for me", leave the list. "Not for
me" can be undone.

Start here shows the best move that is free, isn't marked "Check first" and
opens within 60 days. If nothing passes, it shows the first in the list.

We never show a score or the odds of getting in.

## Check-ins

When a student comes back, the dashboard asks about one thing in their
plan: "Still on it", "Done" or "Dropped it". Then it asks if they have
anything new to add. Finished things join My experiences, and the
suggestions update.

## Finding resources

This happens outside the app:

1. AI research and tips from people, including TikTok, give us leads
2. Each lead is checked against the official page: link, deadline, cost
   and who can apply
3. I approve it before it goes in

A tip that can't be confirmed on an official page doesn't go in.

## Look

White background with a true, medium blue as the one accent color. Not
light blue, cyan or turquoise. Clean, with clear type and real cards. Built
for phones first, with a roomier layout for laptops and Chromebooks.

## Data

data/content.json holds majors, experiences and resources, linked by ID.
The majors are a SAMPLE list until we load a real dataset.

data/schools.json is room for a later library of public college data. The
app doesn't use it yet.

## Saving

localStorage, plus a progress link with choice IDs only, stored after the
# in the URL. No personal text in the link. Opening a link asks before it
replaces what is on the device.

## Later

- AI onboarding: students type bullet points or add a resume, and AI
  organizes what they did. It never writes for them or invents anything
  - Plain code reads the PDF or Word file on their device and removes the
    emails and phone numbers it finds. The file is never uploaded or saved
  - A server step sends the text to Claude, with the key kept private.
    Gemini's API terms don't allow apps for people under 18
  - They edit and confirm the list before anything is saved
  - Needs first: 13 or older, a clear "AI reads this" note, text and
    request limits, a spending cap, a privacy page, and a review by someone
    who knows child privacy law. Made-up resumes only until then
  - If AI fails, tapping still works
- AI suggestions based on the student's whole profile, chosen only from
  resources I approved
- A real dataset of college majors
- A scheduled job that rechecks official pages and only sends me what is
  new or looks wrong
- Accounts and reminders
