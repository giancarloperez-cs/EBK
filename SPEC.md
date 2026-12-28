# PROJECT SPEC

EBK helps students who don't know the unwritten rules of college and
careers. They tap in what they've done, see which tracks they're on,
and get one next move. Mobile first. No login, database or AI.

Screens:
1. Start: one sentence and a Start button
2. About you: grade, what gets in the way (money, rides, time, family)
3. Experiences: tap all that apply
4. Tracks: top 2-3, each showing which experiences led to it
5. Next move: why it matters, first step, time needed, deadline if
   any, last-checked date. Buttons: "Did it", "Stuck", "Not for me"

"Stuck" keeps the move and shows a smaller step. "Did it" and
"Not for me" are saved separately and load a new move.

Data: data/content.json links experiences, tracks and moves by ID.

Logic: lib/recommend.ts removes moves that are expired, wrong grade,
done, rejected or blocked, ranks the rest, and returns a reason.

Saving: localStorage, plus a progress link with choice IDs only,
stored after the # in the URL. No personal text in the link.
