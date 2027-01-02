// MIF3.2R review screen for demonstration D1 (Grade 2 place value: 46), child-centred. A
// reviewer tries each draft lesson exactly as a child would (D1Child.js), then the later
// questions on your own, followed by a short note for the reviewer only. The data (d1.json,
// journeys.json) holds the answers, so this screen is never part of a learner build. Nothing is
// stored or sent.
import React, { useEffect, useState } from "react";
import { Image, View, ScrollView, Text, Pressable, StyleSheet } from "react-native";
import D1Child from "./D1Child";
import { TEACHERS, teacherArt } from "./teacherAssets";
// D1 and D2 (MIF3.3, Grade 6 decimals) share this screen; each has its own words.
const DEMOS = {
  d1: {
    data: require("./d1.json"),
    journeys: require("./journeys.json"),
    heading: ["D1: what does the 4 in 46 mean?", "D1: wat beteken die 4 in 46?"],
    intro: [
      "Grade 2, Term 2 (numbers to 50). Redesigned for a child who has never understood place value: one idea at a time, Wraggies shows first, then you do it together, then the child tries. Draft for founder review: not teacher-reviewed, not active anywhere.",
      "Graad 2, Kwartaal 2 (getalle tot 50). Herontwerp vir ’n kind wat plekwaarde nog nooit verstaan het nie: een idee op ’n slag, Wraggies wys eers, dan doen julle dit saam, dan probeer die kind. Konsep vir die stigter: nog nie deur onderwysers hersien nie, nêrens aktief nie.",
    ],
    ways: [
      ["First way: 10 blocks make 1 ten", "Eerste manier: 10 blokkies maak 1 tien"],
      ["Different way: big and small jumps on a number line", "Ander manier: groot en klein spronge op ’n getallelyn"],
      ["Step back: counting how many", "Stap terug: tel hoeveel"],
    ],
    probe: ["short check of counting", "kort toets van tel"],
    journeyList: [
      "Scripted children: right after the first way · the other way after two rounds · a step back to counting · an early change",
      "Geskrewe kinders: reg ná die eerste manier · die ander manier ná twee rondtes · ’n stap terug na tel · ’n vroeë verandering",
    ],
    back: ["Back to D1", "Terug na D1"],
  },
  d2: {
    data: require("./d2.json"),
    journeys: require("./d2-journeys.json"),
    heading: ["D2: which is bigger, 0,25 or 0,5?", "D2: watter een is groter, 0,25 of 0,5?"],
    intro: [
      "Grade 6, Term 2 (decimal fractions, two decimal places). For a learner who thinks a longer decimal is bigger. Same principles as D1, in a voice for an eleven- or twelve-year-old. Draft for founder review: not teacher-reviewed, not active anywhere.",
      "Graad 6, Kwartaal 2 (desimale breuke, twee desimale plekke). Vir ’n leerder wat dink ’n langer desimale breuk is groter. Dieselfde beginsels as D1, in ’n stem vir ’n elf- of twaalfjarige. Konsep vir die stigter: nog nie deur onderwysers hersien nie, nêrens aktief nie.",
    ],
    ways: [
      ["First way: compare the parts on a hundredths grid", "Eerste manier: vergelyk die dele op ’n honderdsterooster"],
      ["Different way: zoom in on the number line", "Ander manier: zoem in op die getallelyn"],
      ["Step back: tenths and hundredths of one whole", "Stap terug: tiendes en honderdstes van een hele"],
    ],
    probe: ["short check of tenths and hundredths", "kort toets van tiendes en honderdstes"],
    journeyList: [
      "Scripted learners: right after the grid · the number line after two rounds · a step back to tenths and hundredths · an early change",
      "Geskrewe leerders: reg ná die rooster · die getallelyn ná twee rondtes · ’n stap terug na tiendes en honderdstes · ’n vroeë verandering",
    ],
    back: ["Back to D2", "Terug na D2"],
  },
  // MIF3.4: D3 (Grade 7 whole-number operations). No simulated journeys yet: those are built by
  // the app's own journey code, which this demonstration does not change.
  d3: {
    data: require("./d3.json"),
    journeys: null,
    heading: ["D3: 18 + 6 × 4, 314 × 23 and 23 ÷ 4", "D3: 18 + 6 × 4, 314 × 23 en 23 ÷ 4"],
    intro: [
      "Grade 7, Term 1 (calculations with whole numbers). Three difficulties, each with a first way, a genuinely different way and a general lesson for when the cause is not known yet. Same principles as D1 and D2, in a voice for a twelve- or thirteen-year-old. Draft for founder review: not teacher-reviewed, not active anywhere.",
      "Graad 7, Kwartaal 1 (berekeninge met heelgetalle). Drie probleme, elk met ’n eerste manier, ’n werklik ander manier en ’n algemene les vir wanneer die oorsaak nog nie bekend is nie. Dieselfde beginsels as D1 en D2, in ’n stem vir ’n twaalf- of dertienjarige. Konsep vir die stigter: nog nie deur onderwysers hersien nie, nêrens aktief nie.",
    ],
    ways: [
      ["WN-004 left to right · first way: a story with packets", "WN-004 links na regs · eerste manier: ’n storie met pakkies"],
      ["WN-004 · different way: terms in the calculation itself", "WN-004 · ander manier: terme in die berekening self"],
      ["WN-004 · general: brackets around × and ÷", "WN-004 · algemeen: hakies om × en ÷"],
      ["WN-001 second row not moved · first way: an area model", "WN-001 tweede ry nie geskuif nie · eerste manier: ’n oppervlaktemodel"],
      ["WN-001 · different way: what each part is worth, then check the size", "WN-001 · ander manier: wat elke deel werd is, kontroleer dan die grootte"],
      ["WN-001 · general: estimate first, then row by row", "WN-001 · algemeen: skat eers, dan ry vir ry"],
      ["WN-003 remainder as decimal · first way: share the money", "WN-003 res as desimaal · eerste manier: deel die geld"],
      ["WN-003 · different way: the remainder is a fraction", "WN-003 · ander manier: die res is ’n breuk"],
      ["WN-003 · general: multiply back to check", "WN-003 · algemeen: kontroleer met vermenigvuldiging"],
    ],
    probe: ["short check of the earlier skill", "kort toets van die vroeër vaardigheid"],
    journeyList: ["", ""],
    back: ["Back to D3", "Terug na D3"],
  },
};

// D3: the catalogue pattern a wrong answer on your own fits. One answer never establishes a
// difficulty (catalogue doNotInfer); it could be a slip or a guess.
const MIXUPS = {
  "WN-004": ["Not right: fits working strictly left to right (WN-004); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by streng van links na regs werk (WN-004); een antwoord, kan ’n glips, raaiskoot of verkeerde lees wees."],
  "add-first": ["Not right: fits adding before subtracting (a memorised order taken literally); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by optel voor aftrek (’n gememoriseerde volgorde letterlik geneem); een antwoord, kan ’n glips, raaiskoot of verkeerde lees wees."],
  "WN-001": ["Not right: fits the second row not moved one place (WN-001); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by die tweede ry wat nie een plek geskuif is nie (WN-001); een antwoord, kan ’n glips, raaiskoot of verkeerde lees wees."],
  "WN-003": ["Not right: fits the remainder written as the decimal part (WN-003); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by die res as die desimale deel geskryf (WN-003); een antwoord, kan ’n glips, raaiskoot of verkeerde lees wees."],
  truncation: ["Not right: fits the remainder left out; one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by die res wat weggelaat is; een antwoord, kan ’n glips, raaiskoot of verkeerde lees wees."],
};

const lessonFor = (intervention) => intervention.replace(/^INT-/, "LESSON-");
const DECISION = {
  teach: ["Teach", "Onderrig"],
  "teach-again-new-example": ["Same way again, new example", "Dieselfde manier, nuwe voorbeeld"],
  alternative: ["Change to a different way", "Verander na ’n ander manier"],
  investigate: ["Investigate: a short check of the earlier skill", "Ondersoek: ’n kort toets van die vroeër vaardigheid"],
  "step-back": ["Step back to an earlier skill", "Gaan terug na ’n vroeër vaardigheid"],
  return: ["Return to the lesson", "Terug na die les"],
  recheck: ["Ask again another day", "Vra weer ’n ander dag"],
  "brain-decides": ["Stop teaching: the Brain decides", "Stop onderrig: die Brein besluit"],
  "call-adult": ["Call in a parent or teacher", "Roep ’n ouer of onderwyser in"],
};

export default function D1Review({ locale, t, buddy, start, demo = "d1", onChildScreen, seed }) {
  // G5.1: the mascot the child chose becomes their teacher in every D1 lesson (review: chosen
  // here, standing in for the child's own earlier choice). D2 keeps the earlier look.
  const g2 = demo === "d1";
  const [teacher, setTeacher] = useState(start?.teacher ?? "lion");
  const D = DEMOS[demo];
  const d1 = D.data;
  const journeys = D.journeys;
  const L = (pair) => pair[locale === "af" ? 1 : 0];
  const [view, setView] = useState(start ?? { screen: "menu" });
  const lesson = d1.lessons.find((l) => l.lessonId === view.lessonId);
  const data = lesson?.[locale];
  const open = (lessonId) => setView({ screen: "lesson", lessonId, run: Date.now() });
  // G5.1A (founder): the review tools are not part of the child's screen. While a lesson or the
  // later questions are on screen the review bar is hidden; the close button returns here.
  const child = (view.screen === "lesson" || view.screen === "later") && Boolean(data);
  useEffect(() => {
    onChildScreen?.(child);
  }, [child, onChildScreen]);

  if (view.screen === "lesson" && data)
    return (
      <D1Child
        key={`${view.run}-${locale}`}
        data={data}
        mode="lesson"
        seed={seed}
        buddy={buddy}
        locale={locale}
        g2={g2}
        teacher={teacher}
        responsePoses={d1.responsePoses}
        onExit={() => setView({ screen: "menu" })}
        onDone={(log) => setView({ ...view, screen: "after", guided: log })}
      />
    );

  if (view.screen === "later" && data)
    return (
      <D1Child
        key={`${view.run}-${locale}-later`}
        data={data}
        mode="later"
        seed={seed}
        buddy={buddy}
        locale={locale}
        g2={g2}
        teacher={teacher}
        responsePoses={d1.responsePoses}
        onExit={() => setView({ screen: "menu" })}
        onDone={(log) => setView({ ...view, screen: "after-later", answers: log })}
      />
    );

  if (view.screen === "after" && data) {
    const asked = view.guided.filter((g) => g.firstTry != null);
    const first = asked.filter((g) => g.firstTry).length;
    const shown = view.guided.filter((g) => g.shownByWraggies).length;
    const explained = view.guided.filter((g) => g.explained).length;
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("For the reviewer", "Vir die hersiener")}</Text>
        <Text style={s.note}>
          {t(
            `Questions during the lesson, right the first time: ${first} of ${asked.length}. These are never evidence: the child had just been shown how.`,
            `Vrae tydens die les, die eerste keer reg: ${first} van ${asked.length}. Dit is nooit bewys nie: die kind is pas gewys hoe.`,
          )}
        </Text>
        <Text style={s.note}>
          {t(
            `Actions Wraggies did when the child asked for help: ${shown}. Explanations of why after a second miss: ${explained}. Neither counts as the child's own work or as understanding.`,
            `Aksies wat Wraggies gedoen het toe die kind hulp gevra het: ${shown}. Verduidelikings waarom ná ’n tweede fout: ${explained}. Nie een tel as die kind se eie werk of as begrip nie.`,
          )}
        </Text>
        <Text style={s.note}>
          {t(
            "Next comes a later sitting with questions on your own, no help. Only those answers can be evidence, and only the Brain decides what they mean.",
            "Daarna kom ’n latere sessie met vrae op jou eie, sonder hulp. Net daardie antwoorde kan bewys wees, en net die Brein besluit wat hulle beteken.",
          )}
        </Text>
        <Button
          label={t("Try the later questions (another day)", "Probeer die latere vrae (’n ander dag)")}
          onPress={() => setView({ ...view, screen: "later", run: Date.now() })}
          id="d1-later"
        />
        <Button label={L(D.back)} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );
  }

  if (view.screen === "after-later" && data)
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("For the reviewer: on your own", "Vir die hersiener: op jou eie")}</Text>
        {view.answers.map((a) => (
          <View key={a.id} style={s.card}>
            <Text style={s.stepHead}>
              {a.id} · {a.form}
              {a.typed != null ? ` · ${t("typed", "getik")} ${a.typed}` : ""}
            </Text>
            <Text style={s.decision}>
              {a.right
                ? t("Right without help: one answer, for the Brain to weigh with others.", "Reg sonder hulp: een antwoord, wat die Brein saam met ander weeg.")
                : a.mixUp && MIXUPS[a.mixUp]
                  ? L(MIXUPS[a.mixUp])
                  : a.longer
                  ? t("Not right: chose the longer decimal (DEC-001, longer is larger).", "Nie reg nie: die langer desimale breuk gekies (DEC-001, langer is groter).")
                  : a.shorter
                    ? t("Not right: chose the shorter decimal (DEC-002, shorter is larger).", "Nie reg nie: die korter desimale breuk gekies (DEC-002, korter is groter).")
                    : a.zeroSlip
                      ? t("Not right: hundredths written as thousandths (the slip CAPS warns about).", "Nie reg nie: honderdstes as duisendstes geskryf (die fout waarteen KABV waarsku).")
                      : a.face
                  ? t("Not right: fits the mix-up PV_DIGIT_FACE (the digit read as ones); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by die verwarring PV_DIGIT_FACE (die syfer as ene gelees); een antwoord, kan 'n glips of raai wees.")
                  : a.added
                    ? t("Not right: fits tens and ones added (the digits read as ones); one answer, could be a slip, a guess or a misreading.", "Nie reg nie: pas by tiene en ene bymekaargetel (die syfers as ene gelees); een antwoord, kan 'n glips of raai wees.")
                    : t("Not right; no known mix-up.", "Nie reg nie; geen bekende verwarring nie.")}
            </Text>
          </View>
        ))}
        <Text style={s.note}>
          {t(
            `Forms answered right on your own: ${[...new Set(view.answers.filter((a) => a.right).map((a) => a.form))].join(", ") || "none"}. One right answer, or right answers of one kind only, never show understanding: the reteach default needs at least two independent answers across at least two forms, and only the Brain decides what they mean.`,
            `Vorme reg op jou eie: ${[...new Set(view.answers.filter((a) => a.right).map((a) => a.form))].join(", ") || "geen"}. Een regte antwoord, of net een soort regte antwoorde, wys nooit begrip nie: die herleer-verstek vra minstens twee onafhanklike antwoorde oor minstens twee vorme, en net die Brein besluit wat hulle beteken.`,
          )}
        </Text>
        <Button label={L(D.back)} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );

  if (view.screen === "journeys" && journeys) {
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("Simulated journeys", "Gesimuleerde reise")}</Text>
        <Text style={s.warn}>
          {t(
            "Scripted children: every answer was written in advance. These show how Wraggies decides what to do next, not whether the teaching works.",
            "Geskrewe kinders: elke antwoord is vooraf geskryf. Dit wys hoe Wraggies besluit wat om volgende te doen, nie of die onderrig werk nie.",
          )}
        </Text>
        <Text style={s.note}>
          {t(
            "Wraggies default (not a scientific rule): investigate after one unsuccessful check on your own; two unsuccessful rounds normally bring a different way; change earlier if the child clearly stays confused.",
            "Wraggies-verstek (nie ’n wetenskaplike reël nie): ondersoek ná een onsuksesvolle toets op eie houtjie; twee onsuksesvolle rondtes bring gewoonlik ’n ander manier; verander vroeër as die kind duidelik deurmekaar bly.",
          )}
        </Text>
        {journeys.journeys.map((j) => (
          <View key={j.id} style={s.card} testID={`journey-${j.id}`}>
            <Text style={s.cardTitle}>{`${j.id}: ${j.title}`}</Text>
            <Text style={s.note}>{j.summary}</Text>
            {j.steps.map((step, n) => {
              if (step.kind === "probe")
                return (
                  <View key={n} style={s.step}>
                    <Text style={s.stepHead}>
                      {`${t("Day", "Dag")} ${step.day}: ${L(D.probe)} (${step.probe.difficulty})`}
                    </Text>
                    <Text style={s.small}>{step.story}</Text>
                    <Text style={s.decision}>{`→ ${DECISION[step.decision.kind][locale === "af" ? 1 : 0]}`}</Text>
                    <Text style={s.small}>{step.decision.reason}</Text>
                  </View>
                );
              const l = d1.lessons.find((x) => x.lessonId === lessonFor(step.intervention));
              return (
                <View key={n} style={s.step}>
                  <Text style={s.stepHead}>
                    {`${t("Day", "Dag")} ${step.day}: ${l ? l.title[locale] : step.intervention} · ${t("check alone on day", "toets alleen op dag")} ${step.checkDay}`}
                  </Text>
                  <Text style={s.small}>{step.story}</Text>
                  <Text style={s.decision}>{`→ ${DECISION[step.decision.kind][locale === "af" ? 1 : 0]}`}</Text>
                  <Text style={s.small}>{step.decision.reason}</Text>
                  {l && (
                    <Button
                      label={t("Open this lesson", "Maak hierdie les oop")}
                      onPress={() => open(l.lessonId)}
                      id={`journey-${j.id}-${n}`}
                    />
                  )}
                </View>
              );
            })}
          </View>
        ))}
        <Button label={L(D.back)} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.heading}>{L(D.heading)}</Text>
      <Text style={s.note}>{L(D.intro)}</Text>
      <Text style={s.small}>
        {t(
          "Read aloud uses this device's own voice, where it has one. Many devices have no Afrikaans voice; recorded narration is needed before release.",
          "Voorlees gebruik hierdie toestel se eie stem, waar daar een is. Baie toestelle het geen Afrikaanse stem nie; opgeneemde vertelling is nodig voor vrystelling.",
        )}
      </Text>
      {g2 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>{t("Your teacher", "Jou onderwyser")}</Text>
          <Text style={s.small}>
            {t(
              "The mascot a child chose becomes their teacher in every lesson. Pick one to try.",
              "Die maatjie wat ’n kind gekies het, word sy of haar onderwyser in elke les. Kies een om te probeer.",
            )}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TEACHERS.map((id) => (
              <Pressable
                key={id}
                testID={`teacher-${id}`}
                accessibilityRole="button"
                accessibilityLabel={id}
                accessibilityState={{ selected: id === teacher }}
                onPress={() => setTeacher(id)}
                style={[s.teacher, id === teacher && s.teacherOn]}
              >
                <Image source={teacherArt[id].neutral} style={{ width: 56, height: 56 }} resizeMode="contain" />
              </Pressable>
            ))}
          </View>
        </View>
      )}
      {d1.lessons.map((l, n) => (
        <View key={l.lessonId} style={s.card}>
          <Text style={s.cardTitle}>{l.title[locale]}</Text>
          <Text style={s.small}>
            {D.ways[n] ? L(D.ways[n]) : l.lessonId}
          </Text>
          <Button label={t("Try it", "Probeer dit")} onPress={() => open(l.lessonId)} id={`d1-try-${l.lessonId}`} />
        </View>
      ))}
      {journeys && (
        <View style={s.card}>
          <Text style={s.cardTitle}>{t("Simulated journeys", "Gesimuleerde reise")}</Text>
          <Text style={s.small}>{L(D.journeyList)}</Text>
          <Button label={t("See the journeys", "Sien die reise")} onPress={() => setView({ screen: "journeys" })} id="d1-journeys" />
        </View>
      )}
    </ScrollView>
  );
}

const Button = ({ label, onPress, id }) => (
  <Pressable testID={id} accessibilityRole="button" onPress={onPress} style={s.button}>
    <Text style={s.buttonText}>{label}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  page: { padding: 20, gap: 14, maxWidth: 900, width: "100%", alignSelf: "center" },
  heading: { color: "#075353", fontFamily: "Fredoka_600SemiBold", fontSize: 26 },
  note: { color: "#062C29", fontFamily: "NunitoSans_400Regular", fontSize: 16 },
  warn: { color: "#7A3A00", fontFamily: "NunitoSans_700Bold", fontSize: 16 },
  card: { padding: 14, gap: 8, borderRadius: 20, backgroundColor: "#FFFDF7", borderWidth: 1, borderColor: "#E7DABF" },
  cardTitle: { fontFamily: "Fredoka_600SemiBold", fontSize: 20, color: "#062C29" },
  step: { gap: 4, paddingTop: 8, borderTopWidth: 1, borderColor: "#EFE4CC" },
  stepHead: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: "#062C29" },
  small: { fontFamily: "NunitoSans_400Regular", fontSize: 15, color: "#33403E" },
  decision: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: "#075353" },
  button: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#FFCB57",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonText: { fontFamily: "Fredoka_600SemiBold", fontSize: 17, color: "#062C29" },
  teacher: { width: 64, height: 64, borderRadius: 16, borderWidth: 2, borderColor: "#E7DABF", alignItems: "center", justifyContent: "center", backgroundColor: "#FFF7E6" },
  teacherOn: { borderWidth: 4, borderColor: "#105B56", backgroundColor: "#D5ECE8" },
});
