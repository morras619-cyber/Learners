# Stage 42: Learning world map

Status: **plan, waiting for the founder's approval.** Nothing is built yet. (Was Stage 41; moved
to 42 when the founder put children's own phones first, 7 December 2026.)

## 1. Why

The learning plan (`learning-experience-plan.md`, decision 1 and 2) asks for an adventure map,
and for the child's own world to grow as they learn. Today the child's home screen shows the
subjects as a grid of tiles. It works, but nothing on it shows how far the child has come.

Stage 42 adds a **map of the child's own world**: one region per subject the child takes, which
fills in (paths, trees, buildings, little scenes) as the child really learns. It is a picture of
their learning, not a gate in front of it.

## 2. The rules this stage keeps (from the learning plan and CLAUDE.md)

- **The map never locks a topic.** Every region can be tapped at any time and goes to the same
  topics page as today. Areas that have not opened yet are drawn faintly, not hidden or locked.
- **Areas open for real learning and for effort**, never for time spent: finishing practice in a
  topic, and earning a mastery star. A child who needs more practice still opens areas.
- **Nothing is ever lost.** An area that has opened stays open (no streaks, no decay).
- **No new data is stored.** The map is worked out from records we already keep (finished
  practice sessions and mastery stars). So no database change, no data inventory change, and the
  parent's data download and delete stay exactly the same.
- **No comparing children,** no leaderboards, nothing random, nothing to buy.
- **Light pages:** the map is drawn in code (SVG), with no pictures to download, no outside
  fonts or scripts. Tested on a small phone screen.

## 3. What the child sees

**On the home screen:** a new "My world" card near the top, showing a small picture of the map
and the words "3 new places to see" (when something has opened since the last visit, worked out
without storing anything new: see flag 4). The subject tiles stay where they are, so nothing
the child knows moves.

**The map screen (`/kids/map`):**

- One **region per subject** the child takes (4 in Grades 1-3, up to 9 in Grade 7, depending on the grade and the
  child's two languages and Creative Arts forms). Each region has its own landscape:

  | Subject                        | Region (proposal, flag 3)                              |
  | ------------------------------ | ------------------------------------------------------ |
  | Mathematics                    | Number mountains (paths, a bridge, a lookout)          |
  | Home Language                  | Story forest (trees, a reading tree-house, a river)    |
  | First Additional Language      | Word valley (a village with signs, a market)           |
  | Natural Sciences (and Tech.)   | Discovery garden (plants, a pond, a weather station)   |
  | Social Sciences                | Explorer's coast (a lighthouse, a map table, old huts) |
  | Life Skills / Life Orientation | Village green (a playing field, a garden, a clinic)    |
  | Technology (Grade 7)           | Builders' yard (a crane, a windmill, a workshop)       |
  | EMS (Grade 7)                  | Market square (stalls, a bank)                         |
  | Creative Arts                  | Open-air stage (a stage, a gallery, a bandstand)       |

  Landscapes are general, South African in feel (koppies, aloes, a windpomp, the coast), with no
  real places, people or brands.

- Each region has **6 areas** that light up one by one. Proposal for what opens them (flag 1),
  counted per subject, in the child's own grade:

  | Area | Opens when the child has...                                 |
  | ---: | ----------------------------------------------------------- |
  |    1 | finished practice in 1 topic                                |
  |    2 | finished practice in a quarter of the subject's topics      |
  |    3 | finished practice in half of the topics                     |
  |    4 | earned a first mastery star in the subject                  |
  |    5 | finished practice in three quarters of the topics           |
  |    6 | finished practice in every topic, or earned 5 mastery stars |

  Using shares of the topics keeps small subjects (EMS) and big ones (Maths) fair.
  "Finished practice" means one finished practice set in that topic, whatever the score.

- **The child's animal** stands in the region they used last. Tapping a region shows its name,
  "4 of 6 places open", and one big button: "Practise {subject}" (the topics page, as today).
- **For screen readers and anyone who prefers it,** the same map is also a plain list of regions
  with "4 of 6 places open", so nothing depends on seeing the picture.
- **English and Afrikaans** for every word, as for all child screens. Drafts keep the prototype
  banner where draft topics are counted.

## 4. What does not change

Topics, practice, check-ups, missions, the calendar, study plans, practice tests, XP and
dress-up all work exactly as now. The parent's screens do not change. No database change.

## 5. Sub-stages

| Part    | What                                                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **41a** | The rules: which areas are open for a child (worked out from existing records), with unit and family-scoping tests (a test that tries another family's child) |
| **41b** | The region drawings (9 regions, 6 areas each, open and not-yet-open), and a preview page for you                                                              |
| **41c** | The map screen, the home-screen card, English and Afrikaans words, accessibility                                                                              |
| **41d** | Browser test, screenshots (Grade 2 and Grade 6), docs, full CI, **report and stop**                                                                           |

## 6. Flags (I will not decide these)

1. **What opens an area** (section 3 table). My proposal: finished practice per topic, plus
   mastery stars, as shares of the subject's topics. Alternative: count XP per subject (simpler,
   but XP also comes from mission bonuses and practice tests, so it stands less for one subject).
2. **Map next to the subject tiles, or instead of them.** My proposal: next to them for now
   (nothing the child knows moves, and the tiles are the fastest way in on a slow phone). We can
   make the map the main screen in Stage 44 (age-adapted look) once you have seen it.
3. **The region themes** in section 3. Change any you like; they are drawings only.
4. **"New places to see" on the home card.** Without storing anything new, I can only show
   "places opened in the last 7 days". Storing "last time the map was opened" would need one new
   field (listed in the data inventory). My proposal: the 7-day version, no new field.
5. **Grades 6-7.** The learning plan says "never childish for Grades 6-7". My proposal: the same
   map with a calmer look (fewer colours, no bouncing), and the full age-adapted look waits for
   Stage 44.

## 7. Your approval

Reply "Yes" to build Stage 42 as planned (with my proposals for flags 1-5), or tell me what to
change.
