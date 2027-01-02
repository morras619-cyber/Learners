import { WRAGGIES } from "./brandTheme";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { INK, INK_SOFT, InkButton, TEXT, Taped, useSketch } from "./SketchParts";
import Mascot from "./Mascot";
import BuddyPicker from "./BuddyPicker";
import { buddies, mascotExpression } from "./mascotAssets";
import LiveCheckup, { Action as OldAction, s as old } from "./LiveCheckup";
import LivePractice from "./LivePractice";
const { centres } = require("./model.cjs");
const { words, tourStops, togglePick, firstActivity, gameTopic, MAX_PICKS } = require("./welcomeFlow.cjs");

const { MINT } = require("./softMint.cjs");

const TOUR_ART = {
  practice: require("./assets/adventure/academy.webp"),
  homework: require("./assets/adventure/homework.webp"),
  plan: require("./assets/adventure/plan.webp"),
  calendar: require("./assets/adventure/plan.webp"),
};

const MintAction = ({ primary, ...rest }) => (
  <View style={mint.choices}>
    <InkButton {...rest} other={!primary} />
  </View>
);
const Card = ({ children, style }) => <View style={style}>{children}</View>;

/**
 * The child's welcome (founder, 18 December 2026): pick a buddy, hello, which subjects you enjoy,
 * which feel hard, a few questions, a game, a short look around, and "see you tomorrow". The
 * server decides where the questions go and which game follows; what the child taps is never
 * marked or used as evidence (src/learning/welcome.ts).
 */
export default function Welcome({
  api,
  token,
  lang,
  nickname,
  welcome,
  onBuddy,
  onDone,
  onExpired,
  pizzaShop,
  onPizzaShop,
}) {
  const w = words(lang);
  // The one learner look with the intelligent home; the same steps and words.
  const sketch = useSketch();
  const s = sketch ? mint : old;
  const Action = sketch ? MintAction : OldAction;
  const Frame = sketch ? Taped : Card;
  const [step, setStep] = useState(welcome.resumeAt || "buddy");
  const [line, setLine] = useState(0);
  const [buddyId, setBuddyId] = useState(welcome.avatarKey || "lion");
  const [enjoys, setEnjoys] = useState(welcome.enjoys);
  const [hard, setHard] = useState(welcome.hard);
  const [open, setOpen] = useState(null);
  const [tour, setTour] = useState(0);
  const [tomorrow, setTomorrow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const buddy = buddies[buddyId] || buddies.lion;

  // One server call at a time; on failure the child can try the same step again.
  const run = async (job) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await job();
    } catch (e) {
      if (e?.message === "unauthorized") onExpired();
      else setError(() => job);
    } finally {
      setBusy(false);
    }
  };

  const savePicks = () =>
    run(async () => {
      await api.welcomePicks(token, { avatarKey: buddyId, enjoys, hard });
      setStep("hardReply");
    });

  const startQuestions = () =>
    run(async () => {
      const first = firstActivity(await api.welcomeFirst(token));
      if (!first) return setStep("tour");
      try {
        const r =
          first.kind === "checkup"
            ? await api.startCheckup(token, first.topicId)
            : await api.startPractice(token, first.topicId);
        setOpen({
          kind: first.kind,
          topicId: first.topicId,
          sessionId: r.sessionId,
          fresh: r.resumed === false,
        });
      } catch (e) {
        // Already answered today (a welcome cut short): on to the game.
        if (["done_today", "not_found", "nothing_to_practise"].includes(e?.message))
          setStep("game");
        else throw e;
      }
    });

  const startGame = () =>
    run(async () => {
      const game = gameTopic(await api.welcomeGame(token));
      if (!game) return setStep("tour");
      // Maths: the Wraggies World game, the Pizza Shop (founder, 18 December 2026).
      if (game.subjectCode === "MATH" && pizzaShop) return onPizzaShop(game.topicId);
      const topicId = game.topicId;
      let r;
      try {
        r = await api.startPuzzles(token, topicId);
      } catch (e) {
        if (e?.message === "unauthorized") throw e;
        r = await api.startPractice(token, topicId);
      }
      setOpen({
        kind: "practice",
        topicId,
        sessionId: r.sessionId,
        fresh: r.resumed === false,
        game: true,
      });
    });

  const finish = () =>
    run(async () => {
      const r = await api.welcomeDone(token);
      setTomorrow(r?.tomorrow === true);
      setStep("bye");
    });

  if (open?.kind === "checkup")
    return (
      <LiveCheckup
        key={open.sessionId}
        api={api}
        token={token}
        topicId={open.topicId}
        sessionId={open.sessionId}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={() => {
          setOpen(null);
          setStep("game");
        }}
      />
    );
  if (open?.kind === "practice")
    return (
      <LivePractice
        key={open.sessionId}
        api={api}
        token={token}
        sessionId={open.sessionId}
        fresh={open.fresh}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={() => {
          const wasGame = open.game;
          setOpen(null);
          setStep(wasGame ? "tour" : "game");
        }}
      />
    );

  if (step === "buddy")
    return (
      <ScrollView contentContainerStyle={s.root}>
        <BuddyPicker
          initialId={buddyId}
          lang={lang}
          onChoose={(id) => {
            setBuddyId(id);
            onBuddy(id);
            setStep("hello");
          }}
        />
      </ScrollView>
    );

  const say = (text, mood = "neutral") => (
    <>
      <Mascot source={mascotExpression(buddy, mood)} style={s.mascot} />
      <Text accessibilityLiveRegion="polite" style={s.heading}>
        {text}
      </Text>
    </>
  );
  const picker = (picks, setPicks) => (
    <View style={{ gap: 10 }}>
      <Text style={s.notice}>{w.pickUpTo}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
        {welcome.subjects.map((subject) => {
          const on = picks.includes(subject.code);
          const full = !on && picks.length >= MAX_PICKS;
          return (
            <Pressable
              key={subject.code}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on, disabled: full }}
              disabled={full}
              onPress={() => setPicks(togglePick(picks, subject.code))}
              style={[
                s.button,
                { minWidth: 140, flexGrow: 1 },
                on && s.selected,
                full && s.disabled,
              ]}
            >
              <Text style={s.label}>{(on ? "✓ " : "") + subject.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  let body;
  if (step === "hello") {
    const lines = w.hello(nickname);
    body = (
      <>
        {say(lines[line], line === 0 ? "excited" : "neutral")}
        <Action
          primary
          label={w.next}
          onPress={() => (line + 1 < lines.length ? setLine(line + 1) : setStep("enjoys"))}
        />
      </>
    );
  } else if (step === "enjoys") {
    body = (
      <>
        {say(w.enjoysAsk)}
        {picker(enjoys, setEnjoys)}
        <Action primary label={w.next} onPress={() => setStep("enjoysReply")} />
      </>
    );
  } else if (step === "enjoysReply") {
    body = (
      <>
        {say(enjoys.length ? w.enjoysYes : w.enjoysNone, "excited")}
        <Action primary label={w.next} onPress={() => setStep("hard")} />
      </>
    );
  } else if (step === "hard") {
    body = (
      <>
        {say(w.hardAsk)}
        <Text style={s.body}>{w.hardShy}</Text>
        {picker(hard, setHard)}
        <Action primary label={w.next} disabled={busy} onPress={savePicks} />
      </>
    );
  } else if (step === "hardReply") {
    body = (
      <>
        {say(hard.length ? w.hardYes : w.hardNone)}
        <Text style={s.body}>{w.ready}</Text>
        <Action primary label={w.go} disabled={busy} onPress={startQuestions} />
      </>
    );
  } else if (step === "game") {
    body = (
      <>
        {say(w.gameAsk)}
        <Action primary label={w.play} disabled={busy} onPress={startGame} />
        <Action label={w.skip} disabled={busy} onPress={() => setStep("tour")} />
      </>
    );
  } else if (step === "tour") {
    const stops = tourStops(lang, centres);
    const [key, title, text] = stops[tour];
    body = (
      <>
        <Text style={s.notice}>{w.tourTitle}</Text>
        <Image
          accessible={false}
          source={TOUR_ART[key]}
          style={{ height: 120, width: "100%" }}
          resizeMode="contain"
        />
        <Text accessibilityRole="header" style={s.heading}>
          {title}
        </Text>
        <Text style={s.body}>{text}</Text>
        <Action
          primary
          label={w.next}
          disabled={busy}
          onPress={() => (tour + 1 < stops.length ? setTour(tour + 1) : finish())}
        />
      </>
    );
  } else {
    body = (
      <>
        {say(tomorrow ? w.byeReady : w.byeLater, "excited")}
        <Action primary label={w.lookAround} onPress={onDone} />
      </>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.root}>
      <Frame style={s.card}>
        {body}
        {busy && <ActivityIndicator color={sketch ? INK : WRAGGIES.teal} />}
        {error && (
          <>
            <Text accessibilityRole="alert" style={s.body}>
              {w.failed}
            </Text>
            <Action label={w.tryAgain} onPress={() => run(error)} />
          </>
        )}
      </Frame>
    </ScrollView>
  );
}

const mint = {
  ...old,
  ...StyleSheet.create({
    root: { padding: 20, paddingTop: 28, gap: 18, flexGrow: 1 },
    card: { width: "100%", maxWidth: 560, alignSelf: "center", gap: 16 },
    heading: {
      fontFamily: DISPLAY_SEMIBOLD,
      fontSize: 25,
      lineHeight: 31,
      color: TEXT,
      textAlign: "center",
    },
    label: {
      fontFamily: "NunitoSans_800ExtraBold",
      fontSize: 17,
      color: TEXT,
      textAlign: "center",
    },
    body: { fontFamily: "NunitoSans_700Bold", fontSize: 17, color: TEXT, textAlign: "center" },
    notice: {
      fontFamily: "NunitoSans_700Bold",
      fontSize: 15,
      color: INK_SOFT,
      textAlign: "center",
    },
    button: {
      minHeight: 52,
      justifyContent: "center",
      borderWidth: 1.5,
      borderColor: MINT.edge,
      borderRadius: 10,
      backgroundColor: "#fff",
      padding: 12,
    },
    selected: { borderWidth: 2.5, borderColor: INK, backgroundColor: MINT.mint1 },
    choices: { flexDirection: "row", justifyContent: "center" },
  }),
};
