# Exam preparation, steps 5 and 6: what the school's paper really covers

**Status: built and rehearsed on local copies only (31 December 2026, #176, E4 and E5; decision FD-0118).** The shared preview
database and production are untouched: each needs the founder's separate approval of the exact change. What was rehearsed:
[exam-scope-2026-12-31](../release/exam-scope-2026-12-31/README.md).

## In short

|                               | Step 5: parts of a topic                                                         | Step 6: prescribed books and poems                                                            |
| ----------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Why                           | A school often tests half a topic. Today a parent can only tick the whole of it. | A language paper names a book or poem. Today Wraggies cannot even remind the child of it.     |
| What the parent does          | Ticks the parts on the school's list, and says how sure they are of it.          | Types the title and the chapters or pages. Nothing else.                                      |
| What Wraggies does with it    | Study days, checks and practice tests keep to those parts.                       | Plans reading time and general reading or poetry skills. **Never** a question about the book. |
| New personal information      | None: ticks and a choice from three.                                             | One short title typed by a parent.                                                            |
| New places in the database    | One new column, one new small table.                                             | One new small table.                                                                          |
| Legal check needed before use | No new one.                                                                      | Yes, before real families: the privacy notice must name it.                                   |

Both only add. Nothing that exists is changed, moved or deleted, and both can be taken out again.

## Step 5: parts of a topic

**The parent's page.** Under each ticked topic: "The whole topic" (as now) or the parts of that topic, in the school plan's
own words. Then one question: "How sure are you of what is in this test?"

- **Confirmed:** the school's list is ticked in full.
- **Partly known:** what is ticked is right, but more may come.
- **Not known yet:** nothing from the school yet.

**What changes for the child and the parent**

| Parent's answer | Study plan and practice test                                           | What the parent reads                                             |
| --------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Confirmed       | Only the ticked parts                                                  | "This follows the list you ticked."                               |
| Partly known    | The ticked parts                                                       | "The school may ask more than this. Ask for the list."            |
| Not known yet   | General revision of the class's work for the term, called exactly that | "We do not know what is in this test yet. Please ask the school." |
| Not answered    | As today                                                               | As today                                                          |

- A part Wraggies has no questions for is named: "Not in Wraggies: revise this from the school book." It is never replaced
  by another part to fill the test.
- A practice test on a few parts keeps its pattern and marks only as far as those parts allow. If it must be shorter, it
  says so. It is never called the school's full paper.
- What a child knows is still kept for the whole topic. A smaller test does not change it.

**The database**

```sql
CREATE TYPE app."ExamScope" AS ENUM ('confirmed', 'partly', 'unknown');

ALTER TABLE app.calendar_events ADD COLUMN "scope" app."ExamScope";      -- empty: not asked yet
ALTER TABLE app.calendar_events ADD CONSTRAINT calendar_events_scope_kind
  CHECK ("scope" IS NULL OR kind IN ('test', 'exam'));

-- No rows for a topic: the whole topic, exactly as today.
CREATE TABLE app.calendar_event_parts (
  "eventId"     uuid NOT NULL,
  "topicId"     uuid NOT NULL,
  "objectiveId" uuid NOT NULL REFERENCES curriculum.objectives(id) ON DELETE RESTRICT,
  PRIMARY KEY ("eventId", "objectiveId"),
  FOREIGN KEY ("eventId", "topicId")
    REFERENCES app.calendar_event_topics("eventId", "topicId") ON DELETE CASCADE
);
CREATE INDEX calendar_event_parts_objective ON app.calendar_event_parts ("objectiveId");
```

The server also checks that each part belongs to its topic and that the topic is this child's own work.

## Step 6: prescribed books and poems

**The parent's page.** On a language test or exam: "Is there a book, story, play or poem?" Then the kind (a choice), the
title, and "all of it", "chapters ... to ..." or "pages ... to ...". At most five for one test.

**What Wraggies does**

- Plans reading days ("Read chapters 3 to 5 of ...") inside the same daily minutes, with "I did it", as school-book days
  work today. Reading days say nothing about what the child knows.
- Offers its own practice on general skills: finding information, meaning from context, how a poem works. It says that this
  is general and not about the book.
- Tells the parent plainly: "Wraggies does not have this book, so it cannot ask questions about it. Three questions to ask
  at supper: Who is in this part? What happened? Why do you think so?" These three are the same for every book.

**What it never does:** guess the plot, the author or the edition; write a question about the book; look the title up on the
internet or send it to any outside service; keep any of the book's text; take a photograph or a file. Questions about a
real book need the publisher's permission and a teacher. That is a later, separate decision.

**The database**

```sql
CREATE TYPE app."WorkKind"  AS ENUM ('novel', 'short_story', 'drama', 'folktale', 'poem', 'other');
CREATE TYPE app."WorkRange" AS ENUM ('all', 'chapters', 'pages');

CREATE TABLE app.calendar_event_works (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "eventId" uuid NOT NULL REFERENCES app.calendar_events(id) ON DELETE CASCADE,
  kind      app."WorkKind"  NOT NULL,
  title     text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80 AND title !~ '[\r\n]'),
  "range"   app."WorkRange" NOT NULL,
  "from"    integer CHECK ("from" BETWEEN 1 AND 2000),
  "to"      integer CHECK ("to" BETWEEN 1 AND 2000),
  CHECK (("range" = 'all' AND "from" IS NULL AND "to" IS NULL)
      OR ("range" <> 'all' AND "from" IS NOT NULL AND "to" >= "from"))
);
CREATE INDEX calendar_event_works_event ON app.calendar_event_works ("eventId");
```

There is no field for an author, a school, a teacher, a note or any text from the book.

## Privacy

| Question           | Step 5                                                               | Step 6                                                                                                          |
| ------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Why it is kept     | To prepare for the parts the school tests                            | To plan reading time for the right pages                                                                        |
| Who types it       | The parent (ticks only)                                              | The parent. A child never gets a text box.                                                                      |
| Who sees it        | That child and that child's parents                                  | The same                                                                                                        |
| The risk           | None new                                                             | A parent could type a name or a school in the title. The page asks for the title only; 80 characters, one line. |
| Leaves the server? | No                                                                   | No. Not in phone reminders, e-mails, error logs or the audit log.                                               |
| Download           | Added to the family's data download                                  | Added to the family's data download                                                                             |
| Delete             | Goes with the test, the child or the account                         | Goes with the test, the child or the account                                                                    |
| How long           | As the test itself: 3 months after its day (lawyer still to confirm) | The same                                                                                                        |
| Consent            | Covered by the calendar's present purpose                            | The privacy notice must name "titles of prescribed books". The lawyer decides if parents must agree again.      |

`docs/data-inventory.md` gets a line for each in the same change as the database, never later.

## Before either is switched on

1. Tests: another family cannot read, add or delete them; download, delete and the 3-month clean-up include them; a test
   without them works exactly as today.
2. A rehearsal of the database change on a copy, going forward and back.
3. The founder's exact approval of the change to the shared preview database, with a recovery point first.
4. ChatGPT's review. Before real families: the lawyer (step 6) and a language teacher (the general reading help).

Going back: switch the feature off first. Changing a test then keeps what was filled in here. The new tables can stay empty, or be dropped without touching anything else.

## What the founder decides

- **Step 5:** may this database change be built and rehearsed? (Recommended: yes. It adds no personal information.)
- **Step 6:** may the title and the chapters or pages be kept, under the privacy rules above? (Recommended: yes for the
  preview with made-up families. Real families wait for the lawyer.)

Neither answer changes the shared database yet. That approval is asked for separately, with the finished change.
