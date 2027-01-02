import React, { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Action, useStyles } from "./LiveCheckup";
const {
  readView,
  exampleView,
  markView,
  openDoor,
  insertSign,
  BOXES,
  answerText,
} = require("./homeworkView.cjs");

const EMPTY = ["", "", ""];

/** One like the child's sum, with other numbers: one step at a time, at the child's own pace. */
function Example({ example, w, lang, onDone }) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [at, setAt] = useState(0);
  const step = example.steps[at];
  const more = at + 1 < example.steps.length;
  return (
    <View style={s.stack}>
      <Text accessibilityRole="header" style={s.title}>
        {w.exampleTitle}
      </Text>
      <Text style={s.label}>{example.prompt}</Text>
      <View accessibilityLiveRegion="polite" style={s.stack}>
        <Text style={s.body}>{step.say}</Text>
        {step.lines.map((line, i) => (
          <Text key={i} style={s.label}>
            {line}
          </Text>
        ))}
      </View>
      <Text style={s.body}>
        {at + 1} / {example.steps.length}
      </Text>
      <Action
        primary
        label={more ? t("Next step", "Volgende stap") : w.yourTurn}
        onPress={() => (more ? setAt(at + 1) : onDone())}
      />
      {at > 0 && <Action label={t("Back", "Terug")} onPress={() => setAt(at - 1)} />}
    </View>
  );
}

/**
 * The Homework Helper on the phone (LE6.27), as on the website: type a sum, say it is the right
 * one, see one like it with other numbers, then work out your own. The server reads, helps and
 * marks; the right answer is never sent here, and nothing is kept.
 */
export default function LiveHomework({ data, api, token, lang, busy, run, onPractise, onOpen, refused }) {
  const w = data.words;
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [text, setText] = useState("");
  const [sorry, setSorry] = useState("");
  const [door, setDoor] = useState(null);
  const [read, setRead] = useState(null);
  const [example, setExample] = useState(null);
  const [showing, setShowing] = useState(false);
  const [parts, setParts] = useState(EMPTY);
  const [marked, setMarked] = useState(null);
  const [tries, setTries] = useState(0);
  const [problem, setProblem] = useState(false);
  const cursor = useRef(null);

  const again = (message = "") => {
    setRead(null);
    setExample(null);
    setShowing(false);
    setParts(EMPTY);
    setMarked(null);
    setTries(0);
    setSorry(message);
    setDoor(null);
  };
  const ask = async (body, view) => {
    setProblem(false);
    let reply;
    try {
      reply = view(await api.askHomework(token, { ...body, sum: text }));
    } catch (e) {
      // A lost connection keeps what the child typed; signed out or switched off is the page's.
      if (["unauthorized", "not_available"].includes(e.message)) throw e;
      setProblem(true);
      return null;
    }
    if (reply.ok) return reply;
    again(reply.say);
    setDoor(openDoor(reply));
    return null;
  };
  const look = () =>
    run(async () => {
      setSorry("");
      setRead(await ask({ do: "read" }, readView));
    });
  const show = () =>
    run(async () => {
      const reply = await ask({ do: "example" }, exampleView);
      if (!reply) return;
      setExample(reply);
      setShowing(true);
    });
  const answer = read ? answerText(read.answer, parts) : "";
  const check = () =>
    run(async () => {
      const reply = await ask({ do: "answer", answer, tries }, markView);
      if (!reply) return;
      setMarked(reply);
      if (reply.status === "wrong") setTries(tries + 1);
    });
  const type = (value) => {
    setText(value);
    setSorry("");
    setDoor(null);
  };
  const signs = data.signs.includes("/") ? [...data.signs, " "] : data.signs;

  const trouble = problem && (
    <Text accessibilityLiveRegion="polite" style={s.label}>
      {t("That did not work. Try again.", "Dit het nie gewerk nie. Probeer weer.")}
    </Text>
  );

  if (!read)
    return (
      <View style={s.card}>
        <Text style={s.label}>{w.ask}</Text>
        <TextInput
          style={s.input}
          accessibilityLabel={w.ask}
          value={text}
          onChangeText={type}
          onSelectionChange={(e) => {
            cursor.current = e.nativeEvent.selection;
          }}
          onSubmitEditing={look}
          editable={!busy}
          maxLength={data.maxLength}
          keyboardType="decimal-pad"
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
        />
        <View accessibilityLabel={w.extraKeys} style={s.keys}>
          {signs.map((sign) => (
            <Pressable
              key={sign}
              accessibilityRole="button"
              accessibilityLabel={sign === " " ? t("Space", "Spasie") : sign.trim()}
              disabled={busy}
              style={s.key}
              onPress={() => {
                const at = cursor.current;
                type(insertSign(text, at, sign, data.maxLength));
                const next = (at?.start ?? text.length) + sign.length;
                cursor.current = { start: next, end: next };
              }}
            >
              <Text style={s.buttonText}>{sign === " " ? t("Space", "Spasie") : sign.trim()}</Text>
            </Pressable>
          ))}
        </View>
        {!!sorry && (
          <Text accessibilityLiveRegion="polite" style={s.label}>
            {sorry}
          </Text>
        )}
        {door && onOpen && (
          <Action primary label={door.label} disabled={busy} onPress={() => onOpen(door)} />
        )}
        {trouble}
        <Action primary={!door} label={w.read} disabled={busy} onPress={look} />
      </View>
    );

  if (!example)
    return (
      <View style={s.card}>
        <Text style={s.label}>{w.isThis}</Text>
        <Text style={s.heading}>{read.shown}</Text>
        {trouble}
        <Action primary label={w.yes} disabled={busy} onPress={show} />
        <Action label={w.no} disabled={busy} onPress={() => again()} />
      </View>
    );

  if (showing)
    return (
      <View style={s.card}>
        <Example
          key={example.prompt}
          example={example}
          w={w}
          lang={lang}
          onDone={() => setShowing(false)}
        />
      </View>
    );

  const finished = marked?.finished === true;
  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.label}>
        {w.yourTurn}
      </Text>
      <Text style={s.heading}>{read.shown}</Text>
      {!finished && (
        <>
          <Text style={s.body}>{w.exampleWhy}</Text>
          <Action help label={w.showAnother} disabled={busy} onPress={show} />
          {BOXES[read.answer].map((name, i) => (
            <View key={name} style={{ gap: 4 }}>
              <Text style={s.label}>{w[name]}</Text>
              <TextInput
                style={s.input}
                accessibilityLabel={w[name]}
                value={parts[i]}
                onChangeText={(value) => {
                  setParts(parts.map((p, k) => (k === i ? value : p)));
                  setMarked(null);
                }}
                editable={!busy}
                maxLength={11}
                keyboardType={read.answer === "decimal" ? "decimal-pad" : "number-pad"}
              />
            </View>
          ))}
          <Action primary label={w.check} disabled={busy || !answer} onPress={check} />
        </>
      )}
      {trouble}
      {marked && (
        <View accessibilityLiveRegion="polite" style={s.stack}>
          <Text style={s.label}>{marked.say}</Text>
          {!!marked.show && <Text style={s.heading}>{marked.show}</Text>}
        </View>
      )}
      {finished && (
        <>
          <Action
            primary
            label={w.another}
            onPress={() => {
              again();
              setText("");
              cursor.current = null;
            }}
          />
          {example.topic && !refused && (
            <Action
              label={`${w.practise}: ${example.topic.title}`}
              disabled={busy}
              onPress={() => onPractise(example.topic.id, "MATH")}
            />
          )}
        </>
      )}
    </View>
  );
}
