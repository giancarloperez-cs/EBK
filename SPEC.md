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
   and tapping what they already do
2. Dashboard, the home screen from then on:
   - My experiences: a list they can add to and edit
   - My plan: what they said yes to, with its status and deadline
   - Possible next moves: one highlighted pick, then the full list, which
     can be filtered by type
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
light blue, cyan or turquoise. Clean, with clear type and real cards.

## Data

data/content.json holds majors, experiences and resources, linked by ID.

data/schools.json is room for a later library of public college data. The
app doesn't use it yet.

## Saving

localStorage, plus a progress link with choice IDs only, stored after the
# in the URL. No personal text in the link.

## Later

- Fast onboarding: students type bullet points or add a resume, AI pulls
  out their experiences, and they confirm the list before it's saved
- A much longer list of experiences to tap, so nobody gets stuck thinking
- AI suggestions based on the student's whole profile
- A scheduled job that rechecks official pages and only sends me what is
  new or looks wrong
- Accounts and reminders
