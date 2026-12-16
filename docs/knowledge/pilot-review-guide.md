# Review the Engine Playground

## Purpose

This walkthrough helps evaluate the private preview before broader content or media work. Open `http://localhost:8088` for Lessons, with fifteen Module 1 sessions, five work-and-study sessions, six food-and-shopping sessions and six places-and-journeys sessions. Review includes three practice sets and cumulative mixed review. Browsing is passive. **Resume saved practice** returns to an unfinished run. **View saved result** opens a confirmed completion, and another lesson can start directly from its row. The fifty-one standalone exercise entries are under Developer tools at `http://localhost:8088/playground`. Danish remains a draft awaiting teaching review.

## Beginner trial

Ask an English-speaking beginner to use the local preview in a fresh browser session on a phone or at phone width. Allow up to 15 minutes. Record the version and source shown in the navigation footer. Let the learner navigate and read at their own pace. Record where they pause, scroll back, ask for help or abandon a step.

1. Say “Find the first lesson and start learning.” Observe when the learner moves from the introduction to the activity and whether they return to teaching during an answer.
2. Ask them to work through the lesson and reload once after checking an answer. If they make a mistake naturally, ask what they expect **Try again** and **Continue** to do before they choose.
3. If they finish, ask what the result tells them and what they would do next. Observe whether their choice to repeat, continue or go back to Lessons leads where they expected.

Ask “What did you think the activity wanted you to do?”, “What would you do next?” and “Which part, if any, felt unclear or too long?” Note the lesson, part, visible text, approximate elapsed time and the learner’s own words. Record any help given. If time runs out, note the last completed step.

If a follow-up visit is available, ask the learner to start **Verbs and articles together** from **Review**, then decide what to revisit from the result. The [guided practice walkthrough](#try-guided-practice) describes the two-gap activity and [targeted review](#try-targeted-follow-up-practice).

BL-035 uses this trial to learn how beginners navigate and interpret instructions, pacing and feedback. Specialist review of Danish wording, teaching order and accepted answers belongs to [BL-022](pilot-teaching-review.md).

## Try the first twenty-one standalone entries

These checks cover the foundational entries. Later scoped grammar entries are documented
with S05–S13 in the [Module 1 course slice](module-one-course-slice.md); the thematic
vocabulary contracts and walkthrough below cover the additional vocabulary operations.

1. **Present form:** open “Learn this first,” then choose the finite present form. The alternatives deliberately use the same verb. Check the answer, inspect feedback, retry, then advance. Opening the lesson or hint records supported practice; that evidence stays attached to retries of the same exercise.
2. **Article:** expand “Generation controls” and select “Supply the indefinite article.” Type `en` or `et`. Try the wrong gender, then retry with the matching form. A matching accented numeral such as `én` has a different target interpretation from the requested unstressed article; feedback should distinguish that from a gender error.
3. **Order:** select “Arrange a subject-first statement.” Choose whole constituents, including intact noun phrases. Try a subject-first answer, then a fronted object where available. A grammatical, context-dependent fronted statement can miss the requested subject-first target.

4. **Present recall:** select “Supply the present form.” Type one word for the named lemma. Try `æ`, `ø` and `å` buttons with a selection or caret; they assist input and do not count as hints. Opening the lesson reveals the introduced form and records support.
5. **Verb repair:** select “Repair the verb form.” Replace only the marked infinitive, retaining the named verb. A different verb receives acceptable-but-off-target feedback only when the resulting sentence is already in the licensed inventory; other unfamiliar writing stays unknown.
6. **Article repair:** select “Repair the indefinite article.” Replace the marked incorrect article with the noun's unstressed `en` or `et`. The accented numeral distinction still applies.

7. **Meaning recognition:** select “Recognize the meaning.” Match the Danish headword with an English choice. All three alternatives are related introduced meanings. Feedback describes an English choice rather than calling it Danish.
8. **Headword recall:** select “Recall the Danish headword.” Type `bog`, `avis` or `brev` for the specified English meaning. Try another known noun, then an extra article: `en avis` should acknowledge the identified word while requesting a noun-only answer; `et avis` also receives a stored-gender diagnosis. Unrecognized words or synonyms remain outside the bounded assessment, not invalid Danish. Optional teaching still records support.

9. **Sentence writing:** select “Write a Danish sentence.” Produce a whole statement from the English meaning. Compare a correct answer, a grammatical statement with another meaning, a meaning-preserving fronted answer, a known form/article mistake and unsupported writing. Check the separate order, meaning, language and shape facets. Opening the optional language reference records support; its Danish bodies should receive Danish pronunciation from assistive technology.
10. **Short reading:** select “Read a short text.” Read all three facts, then match both the participant and the action in the English question. Each readable noun appears once; all choices are related. Try a distractor referring to the other participant/action, then retry. Optional support records a reveal; this is supported comprehension of explicitly stated facts, not a proficiency judgment.

11. **Danish word choice:** select “Choose the Danish word.” Match an English meaning to one of four related article+noun bundles. Compare a wrong meaning with the correct choice; both are supplied Danish, while only one matches the cue. Optional support explains all four.
12. **All-word tiles:** select “Build a Danish sentence.” Translate the English cue with individual word tiles, including a separate article. Compare subject-first and licensed object-first orders, then omit a required tile; feedback should distinguish target, meaning and response shape.
13. **Spare-word tiles:** select “Choose the present form with word tiles.” Build the sentence while leaving its infinitive unused. Try the infinitive instead, both forms together and a finite fronted statement. A correct finite verb with fronting meets the verb target but misses the requested response order.

14. **Word matching:** select “Match English and Danish words.” Choose an English meaning, then its Danish article+noun phrase. Check one pair, a mixed board and all four correct pairs. Compare per-pair feedback with the whole-board status. **Try again** keeps every pair editable; later attempts are labeled **Retry after feedback**. Use Enter/Space on the buttons, remove a match and regenerate with an unfinished selection. The new board should start with no selection. Check that complete feedback remains readable at 320px with 200% text.

15. **Two gaps:** select “Choose a present verb and article.” Check a correct verb with a wrong or
missing article, and the reverse. Compare each slot's feedback with the whole-response status.
Retry with both choices retained, change/clear either selection, and compare the selected sentence.

16. **Subject selection:** select “Choose a Danish subject word.” Match the explicit English person/group reference with an introduced Danish subject word; compare related forms.
17. **Subject recall:** select “Recall a Danish subject word.” Type only the standalone word. In a group-reference task, compare `I`, `i`, `de` and `De`: ambiguous capitalization should request the taught form without diagnosing a wrong person.
18. **Present er selection:** select “Choose the present form of være.” Choose the introduced finite form rather than the infinitive, using supplied name/identity/profession vocabulary.
19. **Present er recall:** select “Recall the present form of være.” Type `er`. Compare `Er`, a known wrong form and an unsupported word; target, written form and unknown outcomes stay separate.

20. **Thing-reference selection:** select “Choose a reference word for one thing.” Choose the introduced `den` or `det` for the same individual book or letter. Every context supplies the noun bundle, meaning and gender; this assesses reference, not gender recall.
21. **Thing-reference recall:** select “Recall a reference word for one thing.” Type the lowercase reference word. Compare the other introduced word, matching `Den`/`Det`, a multiword answer and unsupported `dem`; unknown writing must not be called invalid Danish.

Use Tab/Enter throughout and try the narrow layout and both themes. If a result cannot be confirmed after a connection problem, “Check the same attempt” safely replays the original submission.

## Try guided practice

Open `http://localhost:8088/practice` and choose **Mixed practice** for eight parts, or **Present verb forms** for six. The verb run alternates choosing a form, written recall and repairing one wrong word, using all five introduced verbs. A saved run resumes directly instead of returning to selection.

Choose **Verbs and articles together** for four two-gap items. Read the optional worked example,
then select choices before opening support: the choices should remain intact. Check both named
feedback cards and compare the primary-verb and supporting-article summary rows. A missing
article remains unevaluable rather than a verb failure. Inspect both themes at enlarged text;
First/Latest columns and the totals must remain separately readable inside their cards.

1. Open the optional introduction, item lesson or hint. The revealed text should receive focus and stay readable, including in a short window with enlarged text.
2. Give an incorrect answer. Check whether feedback distinguishes the target from response constraints and explains opened support. Retry if useful, or choose **Continue** immediately after the saved result.
3. Refresh midway. The same URL should restore the run, checked answer and support; an unsent draft is not guaranteed to survive refresh. Connection uncertainty offers **Retry saved operation**, retaining the original operation identity.
4. Complete the run and compare first versus latest outcomes. Retries and earlier answer exposure remain visible; completion does not establish mastery. Use **Start new practice** to compare another focus. Cancel from an active run to return to the opener with the current URL and draft, or to the alert for a pending operation. Starting another run retains the earlier recovery record.

Assess pacing, exercise transitions, explanation clarity and whether the summary helps decide what to revisit. The [variation audit](practice-variation-audit.md) distinguishes 294 meaningful mixed plans from additional choice/block shuffles; more reviewed language content remains necessary for lasting variety.

## Try the first beginner sessions

Under **Module 1: First steps**, try **Talking about one person**, **Talking to and about groups**,
then **Using the verb to be** (six activities each), followed by **Referring to one thing**
(four activities). Try entering any profile directly:
required teaching should introduce the needed words and references before answers appear.
Assess whether the explanation length and examples work for a complete beginner.

Choose and type answers; compare a known mistake, ambiguous `i`/`De` spelling and an unsupported
word. An unknown answer must remain available for support/retry, with Continue disabled.
A known correction may continue. Opening a lesson/hint must preserve an unfinished answer.
Refresh an answered item and compare the saved response. On completion, compare selection
and written-recall cards, first/latest answers and earlier teaching exposure.

Use **Repeat this session** to confirm the same lesson, or choose **Next** to confirm the named successor.
Cancelling either returns to the completed run. These sessions offer no target-selection review. Completion is
practice evidence after teaching, not independent mastery. The [activation contract](module-one-activation.md)
records the first three profiles; the [S04 contract](inanimate-reference-activation.md) defines supplied
`en bog`/`et brev` gender and separate referential `det`. S04 introduces both forms before two
selections and two recalls. Check its two scoped result rows and that S03 suggests S04.
The directory also includes S05–S13; use the [course slice](module-one-course-slice.md)
for their scoped teaching and assessment checks.

## Try food, cafés and shopping

The six independent P2 sessions contain 3/4/4/3/3/4 activities. Enter any session directly
and read its teaching first; it should review all supplied forms and alternatives.

1. Try **A small breakfast** and **Drinks on the table**. Compare count-noun bundles with
   the selected bare bread/beverage uses, meaning choices, matching and explicit subject reading.
2. Try **Getting attention and receiving a roll**, then **Marking a polite wish**. The
   attention, handover and thanking scenes should distinguish `Undskyld`, `Værsgo` and `Tak`.
   Check whether the long meanings remain clear and the supplied wish order is useful.
3. In **Buying and paying**, follow the explicitly stated purchase-before-payment relation.
   The last-event answer should follow that relation, rather than sentence position alone.
4. In **Requesting a supplied quantity**, match only cup and bottle heads; coffee/water must
   not provide the answer. Submit one pair, then complete the editable retry. Assemble both
   supplied requests with intact quantities; the comma is supplied outside the `tak` tile.
   Request `have` and possession `har` should remain visibly distinct.

Compare the scoped summary after completion and reload it. Supplied ordering is not free
writing, article selection, conjugation or independent beverage recall. An unsupported complete
order stays unknown and blocks continuation until a reviewed retry; it is not a universal
judgment that the Danish is wrong. Record any unclear instruction or repetitive transition.

## Prepare cumulative mixed review

From Lessons → Review, choose **Prepare mixed review**. Browsing remains passive; preparation
reads the current owner's saved teaching. Compare an empty pool, a short pool after one lesson,
and a mixed pool after introducing grammar, work/study and P2 lessons. A run contains up to
eight distinct activities; opening teaching grants eligibility without claiming mastery.

Repeat should prepare from current history afresh. An already saved run must retain its
original selection, graders and exact recovery even after more lessons are introduced.
Review history belongs to the current browser development session with its fixed 24-hour
expiry; it is not an account or cross-device course record. Assess whether mixed operations
make revision more engaging while keeping reading, recognition and supplied ordering distinct.

## Try targeted follow-up practice

From a completed summary, choose targets with the **Review …** checkboxes, then **Start selected review**. Nothing is preselected. Try one written-headword target: it produces one item, with recognition kept separate. Then return through **Source practice** and choose sentence order or articles: grammar review uses several distinct sentences, and articles alternate supply and repair.

For a completed verb run, compare the three operation cards and select each separately. One or two selected operations produce four parts; all three produce six. Follow-up sentences differ from the immediate source. Incorrect typed feedback repeats the learner's sentence and must not claim to have revealed a correct form. The [topic contract](topic-practice.md) defines these boundaries.

From a two-gap summary, choose only verbs, only articles, then both. Each review has four items
and assesses only selected targets. The article-selection card explains that follow-up uses
written recall; its new summary keeps recall distinct from selection. Repeat an article review
from that child and confirm the original source remains unchanged. The [guided-gap contract](guided-gap-practice.md)
defines the separate plan and slot-specific exposure rules.

Check whether selecting targets feels useful and whether source exposure is understandable. Refresh a review midway, complete it, and compare its first/latest outcomes with the unchanged source. Reviews retain possible earlier exposure rather than implying independent mastery. The [follow-up contract](targeted-follow-up.md) records the finite vocabulary pool and saved-lineage boundaries.

## Try vocabulary library practice

On **Vocabulary**, browse and search the entries, then use **Load saved lesson teaching**.
In a fresh browser the library still shows reference entries, and the practice pool is empty.
In **Lessons**, open and save the introductions for **Work, reading and today** and
**Study, courses and Danish**. Return to **Vocabulary** and load saved teaching again.
Under **Practice work and study vocabulary**, try **Recognize meanings** and **Write Danish**
as separate runs. Other work-and-study introductions can increase those counts.

Choose a wrong English meaning in recognition, and try an unreviewed form before the taught
Danish response in written recall. Check the operation labels and review feedback, reload one
saved activity, and return through **Back to vocabulary**. Record whether the library explains
the difference between browsing a word, seeing a meaning choice, and producing the Danish form.
See the [delivery record](vocabulary-library-plan.md#observed-targeted-practice-delivery--19-november-2026)
for the bounded practice pool and the [learner-flow review](learner-flow-review.md) for the software walkthrough.

## Inspect variation

Record the format, seed and index under “Generation controls.” Reusing those coordinates and revisions reproduces the exercise presentation; the API's persisted UUID is a separate identity. Change the index or use “Next exercise” to sample variation. The finite pools contain 99 sentences for present/order and 92 for articles, while E007/E008 each cycle through three selected senses and E011 cycles through four. Matching reuses those four E011 senses with independently shuffled columns; occasional correctly aligned rows are possible. Long-term variety needs more reviewed content.

The [first-step inventory](practice-variation-audit.md#first-step-finite-inventory--10-november-2026)
separately records the bounded one-person, group and `er` sequences. A new seed does not guarantee
new content; the required teaching and answer banks make later recall potentially supported.

For the current inventory, run `./gradlew :engine:exportPilotReview` and read
`engine/build/review/pilot-20.md`. For the retained P2 inventory,
`:engine:exportPilotNineteenReview` writes `engine/build/review/pilot-19-retained.md`.
Use `:engine:exportPilotTenReview` for `pilot-10-retained.md` and `:engine:exportPilotNineReview` for `pilot-9-retained.md`. Retained revision eight is available with `:engine:exportPilotEightReview` at
`engine/build/review/pilot-8-retained.md`; revision seven is available with `:engine:exportPilotSevenReview` at `engine/build/review/pilot-7.md`; revision six is available with `:engine:exportPilotSixReview` at `engine/build/review/pilot-6.md`; revision five with `:engine:exportPilotFiveReview` at `engine/build/review/pilot-5.md`; revision four with `:engine:exportPilotFourReview` at `engine/build/review/pilot-4.md`; revision three with `:engine:exportPilotThreeReview` at `engine/build/review/pilot-3.md`.

## Record feedback

Capture the coordinates, answer and expected result when something seems wrong. Include the application version and source commit from the navigation footer; its link opens the changelog for that build. For guided practice, include the session URL, part number and which support was opened. Separate:

- whether the exercise isolates the intended grammar or vocabulary target;
- whether explanations and feedback are understandable;
- whether Danish meaning, naturalness or accepted variants need correction;
- whether the interaction or variation becomes repetitive.

Use this feedback to choose the next engine work. Danish teaching review and learner trials remain separate from automated software checks; these attempts are practice evidence, with no mastery judgment.

## Try Places and journeys

Enter each of the six sessions directly and inspect its required teaching. Count nouns keep
their articles; station/pharmacy destinations remain complete phrases. Compare homeward
`hjem` with static `hjemme`, and `til stationen` with `på stationen`. A paired mapping choice
should show two readable Danish/English rows and yield one whole-response outcome.

In **Waiting at the station**, try `køre`, `cykler`, `venter`, an unsupported synonym and
`kører`. Check that the first needs present form, the next two describe another action,
and unsupported writing stays unknown. Recall accepts one word. In **A change and the
pharmacy**, rail context supplies the transport situation while the Danish text supplies
the action answer; English context must not reveal it. Reading summaries keep subject,
object, action, destination and static-location facts distinct.

Refresh after partial matching and after a confirmed answer. Saved teaching, editable
pairs, unknown-answer blocking and exact replay must survive. Prepare cumulative review
before and after teaching a P3 session: only a newly prepared version-three run may gain
that material. Check narrow/enlarged layouts and both themes for mapping rows and labels.
See the [contract](vocabulary-places-journeys-activation.md) for grading and version limits.

## Initial user review — 7 November 2026

The user tried the playground and described it as simple, promising, and a start in a good direction. They reported nothing they disliked or disagreed with. This is positive feedback on the version tried; no specific defect or requested correction was raised.

Keep the current direction as the basis for the next discussion. The feedback does not establish Danish teaching approval, learning effectiveness or an exhaustive review of every case. In the subsequent message, the user authorized the [recommended extension](exercise-extension-proposal.md): typed finite-form recall followed by guided single-target repair. Q21 is resolved for this iteration; BL-034 tracks delivery.
