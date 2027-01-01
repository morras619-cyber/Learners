/**
 * The parent area's screens (LE8.01, LE8.33), the same content as the website's parent pages:
 * the family, one child's dashboard, the topics and lessons behind it, a week or month, teaching in
 * steps, practice tests, "Ready for the test?" and the calendar. To read only: what a parent
 * changes is changed on the website. Display only: `d` is a reply parentView.cjs has checked.
 */
import React from "react";
import { Pressable, View } from "react-native";
import {
  Answer,
  AnswerBars,
  Answers,
  BarKey,
  Bullets,
  Card,
  Columns,
  CountedChange,
  Fold,
  ForAll,
  Go,
  Menu,
  NamedShort,
  Sign,
  Squares,
  Story,
  StoryBars,
  StatusBar,
  StepHeads,
  StepsRow,
  T,
  Teaching,
  TestColumn,
  useParent,
  WhatNext,
  WhatYouCanDo,
  s,
} from "./ParentParts";
const v = require("./parentView.cjs");

const FACES = {
  lion: "🦁",
  owl: "🦉",
  elephant: "🐘",
  zebra: "🦓",
  fox: "🦊",
  rabbit: "🐰",
  giraffe: "🦒",
  penguin: "🐧",
  panda: "🐼",
  rhino: "🦏",
};
const row = { flexDirection: "row", alignItems: "center", gap: 10 };
const Face = ({ of, size = 32 }) => (
  <T
    accessible={false}
    accessibilityElementsHidden
    importantForAccessibility="no"
    style={{ fontSize: size, lineHeight: size + 8 }}
  >
    {FACES[of] ?? "🙂"}
  </T>
);

/** Each coming test leads to its own "Ready for the test?" screen. */
function Coming({ cards, title, children }) {
  const { w, lang, open } = useParent();
  const o = w.overview;
  return (
    <Card title={title}>
      {children}
      {cards.map((c) => {
        const when = (c.kind === "exam" ? o.exam : o.test)(v.shortDay(c.day, lang));
        return (
          <Pressable
            key={c.eventId}
            accessibilityRole="button"
            onPress={() => open("ready", { eventId: c.eventId })}
            style={{ minHeight: 48, justifyContent: "center" }}
          >
            <T>
              <T kind="link">{c.title}</T> · {c.subjectName}
            </T>
            <T kind="small">
              {[when, v.readyLine(c, w)].filter(Boolean).join(" · ")}
            </T>
          </Pressable>
        );
      })}
    </Card>
  );
}

function Entry({ e, today }) {
  const { w, open } = useParent();
  const isTest = e.kind === "test" || e.kind === "exam";
  const body = (
    <>
      <Face of={e.child.avatarKey} size={26} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T kind={isTest ? "link" : "strong"}>{e.title}</T>
        <T kind="small">{v.eventLine(e, w)}</T>
        {e.done && <T kind="small">{w.parent.calendar.done}</T>}
      </View>
      <T kind="small">{v.comingDay(e.day, today, w)}</T>
    </>
  );
  const look = [row, { minHeight: 56, paddingVertical: 6 }];
  return isTest ? (
    <Pressable
      accessibilityRole="button"
      onPress={() => open("ready", { eventId: e.id })}
      style={look}
    >
      {body}
    </Pressable>
  ) : (
    <View accessible style={look}>
      {body}
    </View>
  );
}

export function Home({ d }) {
  const { w, lang, open } = useParent();
  const h = w.parent.home;
  return (
    <>
      <T kind="h2">{h.children}</T>
      {d.children.length === 0 && <T>{h.noChildren}</T>}
      {d.children.map((c) => {
        // With more children only the answer, the pictures and "must I do anything?"; what went
        // well and what needed help is one tap away. An only child has the whole story here.
        const full = d.children.length === 1;
        const last = c.lastActive
          ? `${v.recentDay(c.lastActive.day, d.today, w, lang)}, ${c.lastActive.time}`
          : h.notYet;
        const asks = v.asksParent(c.learning?.youCan);
        const lines = v.childLines(c, w);
        const answer = (full ? v.answerLines : v.shortAnswer)(c.learning?.answer);
        const story = c.learning?.story;
        // Nothing known yet about anything: the sentence says it, and the facts take the bar's place.
        const known = (c.learning?.groups ?? []).some((g) => g.group !== "unknown" && g.count > 0);
        const bar = !full && !known && c.learning?.answer?.facts?.length ? null : v.childBar(c, w);
        // The bars already tell when the work was done.
        const about = full || !story
          ? `${w.parent.grade(c.grade)} · ${h.lastActive}: ${last}`
          : w.parent.grade(c.grade);
        return (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            // The label is read instead of what is inside, so it says all of it.
            accessibilityLabel={[
              w.progress.open(c.nickname),
              c.locked && w.own.locked,
              about,
              ...answer,
              ...(story ? v.storyText(story) : []),
              bar && `${bar.name}: ${bar.inWords}`,
              ...(full ? v.namedLines(story).map((n) => `${n.heading}: ${n.text}`) : []),
              ...lines,
            ]
              .filter(Boolean)
              .map((x) => x.replace(/\.$/, ""))
              .join(". ")}
            onPress={() => open("progress", { childId: c.id })}
            style={({ pressed }) => [s.card, asks && s.urgent, pressed && s.pressed]}
          >
            <View style={row}>
              <Face of={c.avatarKey} size={36} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T kind="h3" accessibilityRole="text">
                  {c.nickname}
                </T>
                <T kind="small">{about}</T>
              </View>
              <T style={s.arrow}>›</T>
            </View>
            {answer.map((x, i) => (
              <T key={x} kind={i === 0 ? "h3" : undefined} accessibilityRole="text">
                {x}
              </T>
            ))}
            {story && (
              <View style={{ gap: 6 }}>
                <T>
                  <T kind="strong">{story.title}</T>
                  {full && story.questions ? ` · ${story.questions}` : ""}
                </T>
                {story.questions ? <StoryBars story={story} small /> : <T kind="small">{story.none}</T>}
              </View>
            )}
            {bar && (
              <View testID="child-bar">
                <Squares parts={bar.parts} />
                <T kind="small">{bar.inWords}</T>
              </View>
            )}
            {story && full && <NamedShort story={story} />}
            {lines.map((x) => (
              <T key={x}>{x}</T>
            ))}
            {c.locked && <T kind="strong">{w.own.locked}</T>}
          </Pressable>
        );
      })}
      <CountedChange of={d.changed} />
      <Columns>
        {d.coming.length > 0 && <Coming key="coming" cards={d.coming} title={h.comingTests} />}
        <Card key="calendar" title={h.calendar}>
          {d.reminders.map((e) => (
            <Entry key={`${e.id}-${e.day}`} e={e} today={d.today} />
          ))}
          <Go label={h.openCalendar} onPress={() => open("calendar")} />
        </Card>
      </Columns>
    </>
  );
}

/** Which child, which subject and which period. */
function Choices({ d }) {
  const { w, change } = useParent();
  const f = w.filter;
  const { subject, period } = d.filter;
  const at = (x) => change({ childId: d.child.id, subject, period, ...x });
  return (
    <View style={{ gap: 10 }}>
      <View style={[row, { flexWrap: "wrap" }]}>
        <Face of={d.family.find((c) => c.id === d.child.id)?.avatarKey} />
        <T kind="h2">{d.child.nickname}</T>
        <T kind="small">{w.overview.grade(d.child.grade)}</T>
      </View>
      {(d.family.length > 1 || d.choices.length > 0) && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "flex-start" }}>
          {d.family.length > 1 && (
            <Menu
              label={w.overview.child}
              options={d.family.map((c) => ({
                key: c.id,
                name: `${FACES[c.avatarKey] ?? ""} ${c.nickname}`.trim(),
                on: c.id === d.child.id,
              }))}
              onChoose={(childId) => change({ childId })}
            />
          )}
          {d.choices.length > 1 && (
            <Menu
              label={f.subject}
              options={[{ code: "", name: f.allSubjects }, ...d.choices].map((x) => ({
                key: x.code,
                name: x.name,
                on: (subject ?? "") === x.code,
              }))}
              onChoose={(code) => at({ subject: code || null })}
            />
          )}
          {d.choices.length > 0 && (
            <Menu
              label={f.period}
              options={v.PERIODS.map((x) => ({ key: x, name: f.periods[x], on: x === period }))}
              onChoose={(x) => at({ period: x })}
            />
          )}
        </View>
      )}
    </View>
  );
}

/** What was seen (as SeenChart in the website's ProgressOverview.tsx). */
function Seen({ d, onAll }) {
  const { w, lang } = useParent();
  const o = w.overview;
  const x = v.seen(d, w, lang);
  return (
    <Card title={o.chart} testID="msg-improved">
      {x.about && <T kind="small">{x.about}</T>}
      {x.shown.length > 0 && (
        <>
          <T kind="h3">{o.skills}</T>
          <StepHeads />
          {x.shown.map((g) => (
            <StepsRow key={`${g.title}-${g.day}`} x={g} nickname={d.child.nickname} />
          ))}
        </>
      )}
      {x.more > 0 && <Go plain label={o.moreAlone(x.more)} onPress={onAll} />}
      {x.again.length > 0 && (
        <View testID="look-again" style={{ gap: 4 }}>
          <T kind="h3">{o.again}</T>
          <Bullets items={x.again} />
        </View>
      )}
      {x.answers && (
        <>
          <AnswerBars answers={d.answers} />
          <BarKey />
        </>
      )}
      {x.empty && (
        <View style={[s.quiet, { alignItems: "center" }]}>
          <T kind="h3" accessibilityRole="text" style={{ textAlign: "center" }}>
            {x.empty[0]}
          </T>
          <T style={{ textAlign: "center" }}>{x.empty[1]}</T>
        </View>
      )}
      {x.overTime && (
        <Fold label={o.overTimeTitle}>
          <T kind="small">{o.overTime}</T>
        </Fold>
      )}
    </Card>
  );
}

/** The practice tests stand in their own card: they are no sign of getting better or worse. */
function TestResults({ d }) {
  const { w, open } = useParent();
  const o = w.overview;
  const childId = d.child.id;
  const r = v.testResults(d.tests);
  const notes = v.testNotes(r, w);
  return (
    <Card title={o.tests} testID="tests-chart">
      {r.shown.length > 0 && (
        <>
          <T kind="h3">{r.name}</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
            {r.shown.map((t) => (
              <TestColumn key={t.id} t={t} onPress={() => open("test", { childId, testId: t.id })} />
            ))}
          </View>
        </>
      )}
      {notes ? <T kind="small">{notes}</T> : null}
      {r.hidden && <Go plain label={o.allTests} onPress={() => open("tests", { childId })} />}
    </Card>
  );
}

function StatusNow({ d, onAll }) {
  const { w } = useParent();
  const o = w.overview;
  const st = v.statusNow(d.subjects, v.judgedTitles(d.story));
  // "We don't know yet" of everything is the plain answer above: not explained again.
  const allUnknown = st.groups.length === 1 && st.groups[0].group === "unknown";
  const soFar = d.filter.period === "all";
  return (
    <Card title={o.now} testID="status-now">
      {st.total === 0 ? (
        <T>{v.nothingText(d, w)}</T>
      ) : (
        <>
          {st.skills && <T kind="small">{o.bySkill}</T>}
          {st.bars.map((bar) => (
            <StatusBar key={bar.code} bar={bar} soFar={soFar} />
          ))}
          {st.groups.map((g) => (
            <View key={g.group} style={[row, { alignItems: "flex-start" }]}>
              <Sign group={g.group} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View accessible>
                  <T>
                    {w.progress.group[g.group]}: <T kind="strong">{g.count}</T>
                  </T>
                  {g.group === "unknown"
                    ? !allUnknown && <T kind="small">{o.few}</T>
                    : g.names.length > 0 && <T kind="small">{g.names.join(" · ")}</T>}
                </View>
                {g.more > 0 && (
                  <Go
                    plain
                    label={o.more(g.more)}
                    name={o.moreOf(g.more, w.progress.group[g.group])}
                    onPress={onAll}
                  />
                )}
              </View>
            </View>
          ))}
          {!soFar && <T kind="small">{w.filter.now}</T>}
        </>
      )}
    </Card>
  );
}

/** One look tells where things stand; the rest is a tap away. */
export function Dashboard({ d }) {
  const { w, open } = useParent();
  const { subject, period } = d.filter;
  const urgent = v.asksParent(d.youCan);
  const childId = d.child.id;
  const onAll = () => open("details", { childId, subject, period });
  const status = <StatusNow key="status" d={d} onAll={onAll} />;
  // Before the first work one line says so, under "Where things stand now".
  const started = d.practised || d.choices.length > 0 || !!d.story || d.improved.length > 0;
  const seen = started && <Seen key="seen" d={d} onAll={onAll} />;
  const rest = [
    d.tests.length > 0 && <TestResults key="tests" d={d} />,
    d.coming.length > 0 && (
      <Coming key="coming" cards={d.coming.slice(0, 2)} title={w.overview.coming}>
        <ForAll d={d} />
      </Coming>
    ),
  ].filter(Boolean);
  // As on the website: the plain answer with what comes next, then the pictures.
  return (
    <>
      <Choices d={d} />
      {urgent && <WhatYouCanDo d={d} />}
      <Answer d={d} />
      <Columns>{[d.story && <Story key="story" story={d.story} />, status].filter(Boolean)}</Columns>
      <Columns>{[seen, ...rest].filter(Boolean)}</Columns>
      <CountedChange of={d.changed} />
      <Go label={w.overview.detail} onPress={onAll} />
      <Go label={w.progress.week.link} onPress={() => open("week", { childId })} />
      <Go label={w.period.month.link} onPress={() => open("month", { childId })} />
      <Go label={w.parent.tests.title} onPress={() => open("tests", { childId })} />
    </>
  );
}

/** Each skill now shown alone, in a sentence. */
function ShownAlone({ d, none }) {
  const { w, lang } = useParent();
  const p = w.progress;
  return (
    <Card title={p.improvedTitle}>
      {d.improved.length === 0 ? (
        <T>{none}</T>
      ) : (
        <Bullets
          items={d.improved.map((x) =>
            p.improved(d.child.nickname, x.title, v.shortDay(x.day, lang), x.level),
          )}
        />
      )}
    </Card>
  );
}

function Topic({ x, nickname }) {
  const { w, lang } = useParent();
  const [open, setOpen] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const p = w.progress;
  // Ready words from the server; an older one sends none, and the group's own words stand.
  const says = x.says;
  const label = says?.label ?? p.group[x.group];
  return (
    <View style={[s.card, { paddingVertical: 2 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={[x.title, x.official, label].filter(Boolean).join(". ")}
        onPress={() => setOpen(!open)}
        style={[row, { minHeight: 52 }]}
      >
        <Sign group={x.group} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T>{x.title}</T>
          {!!x.official && <T kind="small">{x.official}</T>}
          <T kind="small">{label}</T>
        </View>
        <T style={s.arrow}>{open ? "▴" : "▾"}</T>
      </Pressable>
      {open && (
        <View style={{ gap: 8, paddingBottom: 12 }}>
          {(!says || says.means) && <T>{says?.means ?? p.groupMeans[x.group](nickname)}</T>}
          {(says?.lines ?? []).map((l) => (
            <View key={l.title}>
              <T style={{ fontWeight: "700" }}>{l.title}</T>
              <T>{l.text}</T>
            </View>
          ))}
          {x.slippedSince && <T>{p.slipped(v.shortDay(x.slippedSince, lang))}</T>}
          {x.notYetLater && <T>{p.notYetLater(v.shortDay(x.notYetLater, lang))}</T>}
          <AnswerBars answers={x.answers} />
          {says?.more.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: more }}
              onPress={() => setMore(!more)}
              style={[row, { minHeight: 48 }]}
            >
              <T style={{ fontWeight: "700", flex: 1 }}>{says.moreTitle}</T>
              <T style={s.arrow}>{more ? "▴" : "▾"}</T>
            </Pressable>
          )}
          {more && says.more.map((m) => <T key={m}>{m}</T>)}
        </View>
      )}
    </View>
  );
}

/** Every practised topic by subject, the answers, and what was taught. */
export function Details({ d }) {
  const { w, open } = useParent();
  const p = w.progress;
  const { subject, period } = d.filter;
  const filtered = subject !== null || period !== "all";
  const n = d.child.nickname;
  return (
    <>
      <Choices d={d} />
      <T kind="h2">{p.subjects}</T>
      {!d.practised && <T>{v.nothingText(d, w)}</T>}
      {period !== "all" && (
        <T kind="small">{d.subjects.length > 0 ? w.filter.now : w.filter.nothing(n)}</T>
      )}
      {d.subjects.map((x) => (
        <View key={x.code} style={{ gap: 8 }}>
          <T kind="h3">{x.name}</T>
          {period === "all" && (
            <T kind="small">{w.period.soFar(x.practised.done, x.practised.of, d.child.grade)}</T>
          )}
          {x.items.length === 0 && <T>{p.noItems}</T>}
          {x.items.map((item) => (
            <Topic key={item.id} x={item} nickname={n} />
          ))}
        </View>
      ))}
      {d.subjects.length > 0 && <T kind="small">{p.practisedOnly}</T>}
      {d.subjects.length > 0 && <Answers answers={d.answers} />}
      <CountedChange of={d.changed} />
      {d.improved.length > 0 && <ShownAlone d={d} />}
      <Teaching
        lessons={d.lessons}
        journeys={d.journeys}
        none={d.helpLessons ? d.helpLessons : filtered ? w.filter.taughtNone : p.taughtNone}
        nickname={n}
      />
      {!!d.helpLessons && d.lessons.length + d.journeys.length > 0 && <T>{d.helpLessons}</T>}
      {d.moreJourneys && <T kind="small">{w.filter.taughtElsewhere}</T>}
      {d.journeys.length > 0 && (
        <Go label={w.own.help} onPress={() => open("lessons", { childId: d.child.id })} />
      )}
    </>
  );
}

/** One week or one month: learning first; how long and how often is only context. */
export function Period({ d }) {
  const { w, lang, open, change } = useParent();
  const p = w.progress;
  const month = d.kind === "month";
  const words = month ? w.period.month : { ...p.week, improvedNone: p.improvedNoneWeek };
  const n = d.child.nickname;
  const childId = d.child.id;
  const go = (first) =>
    change(month ? { childId, month: first.slice(0, 7) } : { childId, week: first });
  return (
    <>
      <T kind="h2">{n}</T>
      {!d.story && <T>{p.week.of(v.shortDay(d.from, lang), v.shortDay(d.to, lang))}</T>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 24 }}>
        {d.before && <Go plain label={words.before} onPress={() => go(d.before)} />}
        {d.after && <Go plain label={words.after} onPress={() => go(d.after)} />}
      </View>
      {!v.didSomething(d) ? (
        <T>{words.nothing(n)}</T>
      ) : (
        <>
          {d.story && (
            <Story
              story={d.story}
              title={p.week.of(v.shortDay(d.from, lang), v.shortDay(d.to, lang))}
            />
          )}
          <Columns>
            <ShownAlone key="improved" d={d} none={words.improvedNone} />
            <Answers key="answers" answers={d.answers} />
          </Columns>
          {d.topics.length > 0 && (
            <Card title={p.week.did}>
              <Bullets
                items={d.topics.map(
                  (t) => `${t.subject}: ${t.title}${t.official ? `\n${t.official}` : ""}`,
                )}
              />
              <T kind="small">{p.week.context(d.sessions, d.minutes)}</T>
            </Card>
          )}
          {d.tests > 0 && (
            <Card>
              <T>{w.period.tests(n, d.tests)}</T>
              <Go label={w.period.testsLink} onPress={() => open("tests", { childId })} />
            </Card>
          )}
          {d.games > 0 && <T>{w.period.games(n, d.games)}</T>}
          <Teaching
            lessons={d.lessons}
            journeys={d.journeys}
            none={d.helpLessons || (d.taught > 0 ? null : words.taughtNone)}
            nickname={n}
          />
          {!!d.helpLessons && d.lessons.length + d.journeys.length > 0 && <T>{d.helpLessons}</T>}
          {d.taught > d.lessons.length && (
            <T kind="small">
              {w.period.taught(d.taught)}
              {d.toldElsewhere ? ` ${w.period.taughtElsewhere}` : ""}
            </T>
          )}
        </>
      )}
      {d.next && d.youCan && (
        <Columns>
          {v.showsNext(d) && <WhatNext key="next" d={d} />}
          <WhatYouCanDo key="you" d={d} />
        </Columns>
      )}
      <Go
        label={month ? p.week.link : w.period.month.link}
        onPress={() => open(month ? "week" : "month", { childId }, true)}
      />
    </>
  );
}

/** Teaching in steps, and a real request with what to try together. */
export function Lessons({ d }) {
  const { w } = useParent();
  const j = w.box.journey;
  const request = (title, lines) => (
    <View style={[s.quiet, s.urgent, { borderWidth: 1 }]}>
      <T kind="strong">{title}</T>
      {lines.map((x, i) => (
        <T key={i}>{x}</T>
      ))}
    </View>
  );
  return (
    <>
      <T kind="h2">{d.child.nickname}</T>
      {d.lessons.length === 0 && <T>{w.own.helpNone}</T>}
      {d.lessons.map((b, i) => (
        <Card key={i} title={j.heading(b.episode, b.about, b.mixUp)}>
          {b.headsUp && (
            <View style={s.quiet}>
              <T kind="strong">{b.headsUp.title}</T>
              {b.headsUp.lines.map((x, k) => (
                <T key={k}>{x}</T>
              ))}
            </View>
          )}
          <T kind="strong">{j.label[b.label] ?? b.label}</T>
          <T>{b.status}</T>
          {b.steps.length > 0 && <Bullets items={b.steps} />}
          <T>
            <T kind="strong">{j.next}</T> {b.next}
          </T>
          {b.practice ? <T kind="small">{b.practice}</T> : null}
          {b.update && (
            <View style={s.quiet}>
              <T kind="strong">{b.update.heading}</T>
              <T>{b.update.learning}</T>
              {b.update.parts.map((part) => (
                <View key={part.title}>
                  <T kind="strong">{part.title}</T>
                  {part.lines.map((x, k) => (
                    <T key={k}>{x}</T>
                  ))}
                </View>
              ))}
            </View>
          )}
          {b.update?.request && request(b.update.request.title, b.update.request.lines)}
          {b.asked &&
            request(j.askedTitle, [
              b.asked.text,
              `${j.tryTogether} ${b.asked.doTogether}`,
              j.askedTeacher,
            ])}
          {b.nothingToDo && <T kind="small">{j.nothingToDo}</T>}
          {b.timeline.length > 0 && (
            <Fold label={j.timeline}>
              <Bullets items={b.timeline.map((x) => `${x.on}: ${x.text}`)} />
            </Fold>
          )}
          {b.seenElsewhere.length > 0 && <Bullets items={b.seenElsewhere} />}
        </Card>
      ))}
    </>
  );
}

export function Tests({ d }) {
  const { w, lang, open } = useParent();
  const t = w.parent.tests;
  const n = d.child.nickname;
  const waiting = d.tests.some((x) => x.completed && x.waiting > 0);
  return (
    <>
      <T>{t.introCentre(n)}</T>
      {d.tests.length === 0 && <T>{t.noneCentre(n)}</T>}
      {d.tests.map((x) => (
        <Pressable
          key={x.id}
          accessibilityRole="button"
          onPress={() => open("test", { childId: d.child.id, testId: x.id })}
          style={({ pressed }) => [s.card, { gap: 2, minHeight: 48 }, pressed && s.pressed]}
        >
          <T kind="strong">
            {x.kind === "check" ? t.quick : ""}
            {x.title} · {v.recentDay(x.day, d.today, w, lang)} {x.time}
          </T>
          <T>
            {x.subjectName} ·{" "}
            {x.completed ? v.checkedMarks(t.marks, x, w) : t.notFinished(x.answered, x.total)}
          </T>
          {x.completed && x.byParent > 0 && <T>{w.overview.byParent}</T>}
          {x.completed && x.waiting > 0 && <T kind="strong">{t.toCheck(x.waiting)}</T>}
        </Pressable>
      ))}
      {waiting && <T kind="small">{w.own.onWebsite}</T>}
    </>
  );
}

/** A written answer: what the child wrote, the marks so far and the marking guide, to read. */
function Written({ a, nickname }) {
  const { w } = useParent();
  const r = w.parent.report;
  const g = a.written;
  return (
    <>
      <T>{g.onPaper ? r.wroteOnPaper(nickname) : `${r.answer(nickname)} ${a.given}`}</T>
      <T kind="strong">
        {a.markedBy === "waiting"
          ? r.waitingFor(a.marks)
          : `${r.outOf(a.marksAwarded, a.marks)} ${a.markedBy === "parent" ? r.byYou : r.byApp}`}
      </T>
      {a.nearMiss ? (
        <T kind="small">
          {r.slip} {a.nearMiss}. {g.spellingCounts ? r.slipCounts : r.slipFine}
        </T>
      ) : null}
      <Fold label={r.memo}>
        <T>
          {r.good} {a.right}
        </T>
        {g.accept.length > 0 && (
          <T kind="small">
            {r.also} {g.accept.join("; ")}
          </T>
        )}
        {/* The points are written in English; the subject's own language under them. */}
        <Bullets items={g.pointsEn.map((x, i) => (g.points[i] ? `${x}\n${g.points[i]}` : x))} />
        {g.reasonNeedsFirst && <T kind="small">{r.reason}</T>}
      </Fold>
    </>
  );
}

export function TestReport({ d }) {
  const { w, lang } = useParent();
  const r = w.parent.report;
  const marks = w.parent.tests.marks;
  const n = d.child.nickname;
  const waiting = d.answers.filter((a) => a.markedBy === "waiting");
  const list = (title, items, note) =>
    items.length > 0 && (
      <Card title={title}>
        <Bullets items={items} />
        {note ? <T kind="small">{note}</T> : null}
      </Card>
    );
  return (
    <>
      <Card title={`${d.title} · ${v.recentDay(d.day, d.today, w, lang)} ${d.time}`}>
        <T>
          {d.subjectName}
          {d.shapedLike ? r.shaped(d.shapedLike) : ""}
        </T>
        <T kind="h1" accessibilityRole="text">
          {d.completed ? v.checkedMarks(marks, { ...d, waiting: waiting.length }, w) : r.notFinished(d.answers.length, d.total)}
        </T>
        {d.completed && waiting.length > 0 && (
          <>
            <T kind="strong">
              {r.waiting(
                waiting.length,
                waiting.reduce((sum, a) => sum + a.marks, 0),
              )}
            </T>
            <T kind="small">{w.own.onWebsite}</T>
          </>
        )}
        <T>
          {d.minutesTaken !== null ? r.taken(d.minutesTaken, d.minutes) : r.suggested(d.minutes)}
        </T>
        <T kind="small">{r.guide}</T>
        {d.metBefore > 0 && <T kind="small">{r.metBefore(d.metBefore, n)}</T>}
        {d.corrected ? <T kind="small">{d.corrected}</T> : null}
      </Card>
      {d.exam ? (
        <Card title={d.exam.about}>
          {d.exam.lines.map((line) => (
            <T key={line}>{line}</T>
          ))}
        </Card>
      ) : null}
      {list(
        r.perTopic,
        d.perTopic.map(
          (t) =>
            `${t.title}: ${v.checkedMarks(marks, t, w)}${t.waitingText ? ` · ${t.waitingText}` : ""}${t.notAnswered > 0 ? r.notAnswered(t.notAnswered) : ""}`,
        ),
      )}
      {list(r.next, d.workOnNext, `${r.nextNote(n)} ${d.restsOn ?? ""}`.trim())}
      {d.notKnownYet ? (
        <Card title={d.workOnNext.length > 0 ? undefined : r.next}>
          <T>{d.notKnownYet}</T>
        </Card>
      ) : null}
      {list(
        r.mistakes,
        d.mixUps.map((x) => `${x.text}${x.count > 1 ? r.times(x.count) : ""}`),
      )}
      {list(`${r.notIn}. ${d.exam?.onPaper ?? r.onPaper}`, d.onPaper)}
      {list(r.noQuestions, d.missingTopics)}
      {list(r.partsNotAsked, d.partsNotAsked ?? [])}
      <T kind="h2">{r.every}</T>
      {d.answers.map((a) => (
        <Card key={a.index}>
          <T kind="strong">
            {a.index + 1}. {a.prompt}
          </T>
          {a.written && d.completed ? (
            <Written a={a} nickname={n} />
          ) : (
            <>
              <T>
                {r.answer(n)} {a.given} · {a.correct ? r.right : r.rightAnswer(a.right)}
              </T>
              {a.workedStep ? <T kind="small">{a.workedStep}</T> : null}
            </>
          )}
        </Card>
      ))}
    </>
  );
}

/** "Ready for the test?" and "Help tonight". It holds answers, so it is never on a child's screen. */
export function Ready({ d }) {
  const { w, lang } = useParent();
  const t = w.parent.ready;
  const h = w.parent.help;
  const c = d.card;
  if (!c)
    return (
      <>
        <T kind="h2">{d.event.title}</T>
        <T>{d.event.day < d.today ? t.over : t.noTopics}</T>
      </>
    );
  const marks = (label, m) => m && `${label}: ${t.marks(m.got, m.of, m.waiting)}`;
  return (
    <>
      <T kind="h2">
        {c.day === d.today
          ? t.isToday(d.child.nickname, c.kind)
          : t.readyFor(d.child.nickname, v.dayWords(c.day, lang))}
      </T>
      <T>
        {w.parent.kinds[c.kind]}: <T kind="strong">{c.title}</T> · {c.subjectName}
      </T>
      <Columns>
        <Card key="topics">
          {(c.brief?.lines ?? []).map((x) => (
            <T key={x.title}>
              <T kind="strong">{x.title}:</T> {x.text}
            </T>
          ))}
          {(c.about ?? []).map((x) => (
            <T key={x}>{x}</T>
          ))}
          {c.topics.length === 0 && !c.about?.length && <T>{t.noTopics}</T>}
          {c.topics.map((x) => (
            <View key={x.id} accessible style={{ gap: 2 }}>
              <T>
                {x.title}: <T kind="strong">{t.words[x.readiness]}</T>
              </T>
              {!x.practise && <T kind="small">{t.book}</T>}
              {x.onlyParts && <T kind="small">{t.onlyParts}</T>}
              {x.markedByParent && <T kind="small">{t.topicByParent}</T>}
            </View>
          ))}
          <T>{c.sentence}</T>
          {!!c.brief && <T kind="small">{c.brief.scope}</T>}
          {[marks(t.check, c.check), marks(t.rehearsal, c.rehearsal)].filter(Boolean).map((x) => (
            <T key={x}>{x}</T>
          ))}
          {[
            [t.check, c.check],
            [t.rehearsal, c.rehearsal],
          ].map(
            ([test, m]) =>
              m?.byParent > 0 && (
                <T key={test} kind="small">
                  {t.byParent(test, m.byParent, m.of)}
                </T>
              ),
          )}
          {c.metBefore > 0 && <T kind="small">{t.metBefore(c.metBefore, d.child.nickname)}</T>}
          {c.notAlone > 0 && <T kind="small">{t.notAlone(c.notAlone)}</T>}
          {c.shortOfDays && <T>{t.short}</T>}
          <Fold label={t.meaning}>
            {["ready", "nearly", "needs_work"].map((k) => (
              <T key={k} kind="small">
                {t.words[k]}
                {t.means[k]}
              </T>
            ))}
            <T kind="small">
              {t.words.too_early}
              {t.tooEarlyHome}
            </T>
          </Fold>
        </Card>
        {d.help && (
          <Card key="help" title={h.title}>
            <T>
              {h.topic} <T kind="strong">{d.help.topic}</T>
            </T>
            {d.help.questions.length > 0 && <T kind="h3">{h.ask}</T>}
            {d.help.questions.map((q, i) => (
              <View key={i}>
                <T>
                  {i + 1}. {q.question}
                </T>
                {q.choices.length > 0 && <T kind="small">{h.choices(q.choices.join(" · "))}</T>}
                <Fold label={h.show}>
                  <T>{q.answer}</T>
                </Fold>
              </View>
            ))}
            {d.help.watchOut && (
              <>
                <T kind="h3">{h.watch}</T>
                <T>
                  {(d.help.watchOut.kind === "own" ? h.own : h.national)(d.child.nickname)}{" "}
                  {d.help.watchOut.text}
                </T>
              </>
            )}
            <T kind="small">{h.note}</T>
          </Card>
        )}
      </Columns>
    </>
  );
}

export function Calendar({ d }) {
  const { w, lang, change } = useParent();
  const c = w.parent.calendar;
  return (
    <>
      {d.reminders.length > 0 && (
        <Card title={c.reminders}>
          {d.reminders.map((e) => (
            <Entry key={`${e.id}-${e.day}`} e={e} today={d.today} />
          ))}
        </Card>
      )}
      <T kind="h2">{c.nextWeeks(d.weeks)}</T>
      {d.items.length === 0 && <T>{c.nothing}</T>}
      {v.byDay(d.items).map((x) => (
        <Card key={x.day}>
          <T kind="h3">
            {x.day === d.today ? `${w.parent.today}, ` : ""}
            {v.dayWords(x.day, lang)}
          </T>
          {x.items.map((e) => (
            <Entry key={`${e.id}-${e.child.id}`} e={e} today={d.today} />
          ))}
        </Card>
      ))}
      {d.weeks === 4 && <Go label={c.show12} onPress={() => change({ weeks: "12" })} />}
      <T kind="small">{w.own.addOnWebsite}</T>
    </>
  );
}
