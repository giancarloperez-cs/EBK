# PROJECT SPEC

EBK gives students the cultural capital that connected kids already
hear at home: the unwritten rules of college and careers. They pick a
goal, tap in what they already do, watch their strengths and gaps fill
in, and get one next move. Mobile first. No login, database or AI.

The student does the work. We never write it for them.

## Screens

1. Start: one sentence and a Start button
2. Goal: pick a major. "Not sure yet" is a real choice. Everyone here is
   aiming for college
3. Main: students tap what they already do, the four areas fill in live,
   and the next move card sits at the bottom. It asks for their grade
   before showing the first move. It asks about classes and what gets in
   the way (money, rides, time, family) only when a move needs it

Tapping the card opens the full move: which gap it fills, the insider
line, why it matters, first step, time needed, deadline if any,
last-checked date. Buttons: "Did it", "Stuck", "Not for me".

"Stuck" keeps the move and shows a smaller step. "Did it" and
"Not for me" are saved separately and load a new move. "Did it" can raise
an area from "Not yet" to "Started", never to "Strong".

## Profile

There are no tracks or paths. Everyone gets the same profile, with four
areas:

1. Depth in one thing: sticking with something, not doing many things
2. Something real to show
3. Helping others
4. An adult who can vouch for you

Each area is "Not yet", "Started" or "Strong". The weakest areas are the
gaps. We never show an overall score or the odds of getting in.

Grades are already on the student's record, so they are never scored and
never a gap. Grade level and classes are only used to check if a move
fits.

## Moves

Every move fills at least one gap and strengthens the student's
application. Every move needs an insider line with two parts:

- the unwritten rule behind the move
- why nobody tells you

The insider lines are supplied by hand, never made up. A move without one
doesn't go in.

## Data

data/content.json links goals, experiences, areas and moves by ID.

data/schools.json is room for a later library of public college data
(Ivies, UCs and others): what each school says it values, with its source
and last-checked date. Plain lookups, no LLM. For now it holds one school
labeled SAMPLE, and the app doesn't use it yet.

## Logic

lib/profile.ts turns taps and finished moves into the four areas.

lib/recommend.ts removes moves that have no insider line, or are expired,
wrong grade, missing a needed class, done, rejected or blocked. It ranks
the rest by the student's biggest gap, then their goal, and returns a
reason.

## Saving

localStorage, plus a progress link with choice IDs only, stored after the
# in the URL. No personal text in the link.
