import { WRAGGIES } from "./brandTheme";
// Development-only visual QA. No account, network, persistence or grading.
import React, { useState } from "react";
import PizzaShopPreview from "./PizzaShopPreview";
import ParentAreaPreview from "./ParentAreaPreview";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import PreviewConnection from "./PreviewConnection";
import { BrandHero } from "./BrandLogo";
import { Question } from "./LivePractice";
import ReadingComprehension from "./ReadingComprehension";
import { NewspaperHeader, NewspaperPassage } from "./NewspaperReading";
import { InformationHeader, InformationPassage } from "./InformationReading";
import { newspaperReady } from "./assets/reading/newspaper";
const entries = require("./diaryReview.json");
const fixtures = require("./diaryPreviewFixtures.json");
const poetryEntries = require("./poetryReview.json");
const poetryFixtures = require("./poetryPreviewFixtures.json");
const newspaperEntries = require("./newspaperReview.json");
const newspaperFixtures = require("./newspaperPreviewFixtures.json");
const { informationEntries, informationMetadata } = require("./informationPresentation.cjs");
const informationFixtures = require("./informationPreviewFixtures.json");
const { readingLayout, parsePassage } = require("./readingPassage.cjs");
const { storyEntries } = require("./storyPresentation.cjs");
const { dramaEntries } = require("./dramaPresentation.cjs");
const { instructionEntries } = require("./instructionsPresentation.cjs");
const instructionFixtures = require("./instructionsPreviewFixtures.json");

function Action({ label, onPress }) {
  return (
    <Pressable accessibilityRole="button" style={s.action} onPress={onPress}>
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}

// Written-only articles have a real reading preview; no fabricated tap question or marking.
function WrittenNewspaperSample({ fixture, onClose }) {
  const [width, setWidth] = useState(0);
  const e = newspaperEntries.find((entry) => entry.source === fixture.source && entry.key === fixture.key);
  const layout = { ...parsePassage({ title: e.title, text: e.text }), newspaper: { art: e.art, language: e.language } };
  const af = e.language === "af";
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to preview" onPress={onClose} style={s.close}>
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <View style={s.track}><View style={s.fill} /></View>
        <Text style={s.counter}>4/10</Text>
      </View>
      <ScrollView contentContainerStyle={s.menu} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 40 && (
          <>
            <NewspaperHeader width={Math.min(width, 680) - 40} compact={false} label={af ? "Koerant" : "Newspaper"} />
            <NewspaperPassage layout={layout} width={Math.min(width, 680) - 40} fontScale={1} />
          </>
        )}
        <Text style={s.title}>{af ? "Geskrewe vraag" : "Written question"}</Text>
        <Text style={s.body}>{fixture.prompt}</Text>
        <Text style={s.body}>{af ? "Slegs visuele voorskou." : "Visual preview only. Written answers are not saved."}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
// Visual-only inspection of any registered information passage, including written-only sources.
function InformationSample({ entry, onClose }) {
  const [width, setWidth] = useState(0);
  const layout = { ...parsePassage({ title: entry.title, text: entry.text }), information: informationMetadata(entry) };
  const af = entry.language === "af";
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to preview" onPress={onClose} style={s.close}>
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <View style={s.track}><View style={s.fill} /></View>
        <Text style={s.counter}>4/10</Text>
      </View>
      <ScrollView contentContainerStyle={s.menu} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 40 && <>
          <InformationHeader width={Math.min(width, 680) - 40} compact={false} label={af ? "Inligting" : "Information"} />
          <Text style={s.body}>{af ? "Slegs visuele voorskou." : "Visual preview only — no answers or learner records."}</Text>
          <InformationPassage layout={layout} width={Math.min(width, 680) - 40} fontScale={1} />
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}
// Use the actual shared reader for all stories; no learner data or fabricated answers.
function StorySample({ entry, onClose }) {
  const [memory] = useState(() => new Map());
  const af = entry.language === "af";
  const layout = {
    ...parsePassage({ title: entry.title, text: entry.text }),
    story: true, storyLanguage: entry.language,
    ...(entry.art ? { illustration: entry.art } : { storyPlaceholder: true }),
  };
  return (
    <SafeAreaView style={s.safe}>
      <View style={[s.header, { backgroundColor: "#FFF7E6" }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to preview" onPress={onClose} style={[s.close, { backgroundColor: "transparent" }]}>
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <View style={[s.track, { backgroundColor: "#D0E7E1" }]}><View style={[s.fill, { backgroundColor: WRAGGIES.teal }]} /></View>
        <Text style={[s.counter, { color: WRAGGIES.teal }]}>4/10</Text>
      </View>
      <ReadingComprehension lang={af ? 1 : 0} layout={layout} showsDraft={true} memory={memory}
        question={<View style={{ gap: 12 }}><Text style={s.body}>{entry.questions[0]?.prompt}</Text>
          <Text style={s.body}>{af ? "Slegs visuele voorskou." : "Visual preview only — answer controls are disabled."}</Text></View>}
        confirmDisabled={true} />
    </SafeAreaView>
  );
}
// Same live reader and theatre assets; preview does not fabricate or save answers.
function DramaSample({ entry, onClose }) {
  const [memory] = useState(() => new Map());
  const af = entry.language === "af";
  const layout = { ...parsePassage({ title: entry.title, text: entry.text }), drama: true };
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to preview" onPress={onClose} style={s.close}>
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <View style={s.track}><View style={s.fill} /></View>
        <Text style={s.counter}>4/10</Text>
      </View>
      <ReadingComprehension lang={af ? 1 : 0} layout={layout} showsDraft={true} memory={memory}
        question={<View style={{ gap: 12 }}><Text style={s.body}>{entry.questions[0]?.prompt}</Text>
          <Text style={s.body}>{af ? "Slegs visuele voorskou." : "Visual preview only — answer controls are disabled."}</Text></View>}
        confirmDisabled={true} />
    </SafeAreaView>
  );
}
function DiarySample({ fixture, onClose }) {
  const [memory] = useState(() => new Map());
  const entry = [...entries, ...poetryEntries, ...newspaperEntries, ...informationEntries, ...instructionEntries].find((e) => e.source === fixture.source && e.key === fixture.key);
  const question = {
    type: "tap",
    prompt: fixture.prompt,
    tap: {
      format: fixture.format || "choose_one",
      passage: { title: entry.title, text: entry.text },
      options: fixture.options,
      hint: fixture.hint,
    },
  };
  const reading = readingLayout(question, {
    allowDiary: true,
    allowPoetry: true,
    allowNewspaper: true,
    newspaperAssetsReady: newspaperReady,
    allowInformation: true,
    allowInstructions: true,
    informationAssetsReady: true,
    allowStory: true,
    allowIllustration: true,
  });
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to preview"
          onPress={onClose}
          style={s.close}
        >
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <View style={s.track}><View style={s.fill} /></View>
        <Text style={s.counter}>4/10</Text>
      </View>
      {!reading?.newspaper && !reading?.information && !reading?.instructions && <Text style={s.notice}>LOCAL VISUAL TEST • no learner records</Text>}
      <Question
        question={question}
        lang={fixture.language === "af" ? 1 : 0}
        reading={reading}
        readingMemory={memory}
        noHints={false}
        busy={false}
        hidden={false}
        showsDraft={true}
        onHint={async () => true}
        onAnswer={() => Alert.alert("Preview only", "Answer confirmed locally. Nothing was saved.")}
      />
    </SafeAreaView>
  );
}

export default function DiaryPreviewLauncher({ onClose }) {
  const [connected, setConnected] = useState(false);
  const [pizza, setPizza] = useState(false);
  const [parentArea, setParentArea] = useState(false);
  const [parents, setParents] = useState(false);
  const [selected, setSelected] = useState(null);
  const [poetrySubject, setPoetrySubject] = useState("featured");
  const [informationSubject, setInformationSubject] = useState("enghl");
  const [storySubject, setStorySubject] = useState("enghl");
  const [storyGrade, setStoryGrade] = useState("1");
  const [dramaSubject, setDramaSubject] = useState("enghl");
  if (pizza) return <PizzaShopPreview onClose={() => setPizza(false)} />;
  if (parentArea) return <ParentAreaPreview onClose={() => setParentArea(false)} />;
  if (parents) return <PreviewConnection parents onClose={() => setParents(false)} />;
  if (connected) return <PreviewConnection onClose={() => setConnected(false)} />;
  if (selected?.dramaEntry) return <DramaSample key={selected.dramaEntry.passageId} entry={selected.dramaEntry} onClose={() => setSelected(null)} />;
  if (selected?.storyEntry) return <StorySample key={selected.storyEntry.passageId} entry={selected.storyEntry} onClose={() => setSelected(null)} />;
  if (selected?.informationEntry) return <InformationSample key={selected.informationEntry.passageId} entry={selected.informationEntry} onClose={() => setSelected(null)} />;
  if (selected) return selected.readingOnly ? <WrittenNewspaperSample key={selected.id} fixture={selected} onClose={() => setSelected(null)} /> : <DiarySample key={selected.id} fixture={selected} onClose={() => setSelected(null)} />;
  const rank = (f) => f.id === "ENGFAL-G4-T1-02-02-Q7" ? 0 : f.id === "ENGHL-G4-T1-02-02-Q7" ? 1 : 2;
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.menu}>
        <BrandHero />
        <Text style={s.title}>Development preview</Text>
        <Text style={s.title}>Pizza Shop · V2 playtest</Text>
        <Text style={s.body}>Original offline game. Sample play only; no learner results or rewards are recorded by Wraggies.</Text>
        <Action label="Play Pizza Shop / Speel Pizzawinkel" onPress={() => setPizza(true)} />
        <Text style={s.title}>Parent area · sample family</Text>
        <Text style={s.body}>What a parent will read. Made-up children only.</Text>
        <Action label="Open the parent area / Maak die ouergedeelte oop" onPress={() => setParentArea(true)} />
        <Text style={s.body}>Or with your test family, through the website's own sign-in. Works only where it is switched on.</Text>
        <Action label="Parent sign-in / Ouer meld aan" onPress={() => setParents(true)} />
        <Text style={s.body}>Diary and poetry device check — no login required. Real curriculum samples, no account data or saved results.</Text>
        {[...fixtures].sort((a, b) => rank(a) - rank(b)).map((f) => {
          const e = entries.find((entry) => entry.source === f.source && entry.key === f.key);
          const grade = f.id.match(/-G([1-7])-/)[1];
          const label = rank(f) === 0 ? "Ayanda's Diary" : rank(f) === 1 ? "Sipho's Diary" :
            f.id.startsWith("ENGHL-G7") ? "Nomsa's diary entry" :
            f.id.startsWith("ENGFAL-G7") ? "Zinhle's diary entry" : e.title;
          return <Action key={f.id} label={`Grade ${grade} · ${label}`} onPress={() => setSelected(f)} />;
        })}
        <Text style={s.title}>Poetry · 82 passages</Text>
        <Text style={s.body}>Choose a subject to browse every poem, or start with the seven original examples.</Text>
        {[
          ["featured", "Featured poetry (7)"],
          ["enghl", "English Home Language (26)"],
          ["engfal", "English First Additional Language (17)"],
          ["afrhl", "Afrikaans Home Language (24)"],
          ["afrfal", "Afrikaans First Additional Language (15)"],
        ].map(([subject, label]) => (
          <Pressable
            key={subject}
            accessibilityRole="button"
            accessibilityState={{ selected: poetrySubject === subject }}
            style={[s.filter, poetrySubject === subject && s.filterSelected]}
            onPress={() => setPoetrySubject(subject)}
          >
            <Text style={[s.actionText, poetrySubject === subject && s.filterTextSelected]}>
              {label}
            </Text>
          </Pressable>
        ))}
        {poetryFixtures.filter((f, i) =>
          poetrySubject === "featured" ? i < 7 : f.source.split("/")[2] === poetrySubject,
        ).map((f) => {
          const e = poetryEntries.find((entry) => entry.source === f.source && entry.key === f.key);
          const grade = f.id.match(/-G([1-7])-/)[1];
          return <Action key={f.id} label={`Grade ${grade} · ${e.title}`} onPress={() => setSelected(f)} />;
        })}
        <Text style={s.title}>Newspapers · 35 passages</Text>
        <Text style={s.body}>Approved template. Missing artwork has a fixed-size placeholder; written-only passages are visual previews.</Text>
        {newspaperReady && newspaperFixtures.map((f) => {
          const e = newspaperEntries.find((entry) => entry.source === f.source && entry.key === f.key);
          const grade = f.id.match(/-G([1-7])-/)[1];
          return <Action key={f.id} label={`Grade ${grade} · ${e.title}${f.readingOnly ? " · Written" : ""}`} onPress={() => setSelected(f)} />;
        })}
        <Text style={s.title}>Information · {informationEntries.length} passages</Text>
        <Text style={s.body}>Approved Information template; missing illustrations have a 5:4 placeholder. Choose a subject to inspect its passages.</Text>
        {[
          ["enghl", "English Home Language"],
          ["engfal", "English First Additional Language"],
          ["afrhl", "Afrikaans Home Language"],
          ["afrfal", "Afrikaans First Additional Language"],
        ].map(([subject, label]) => (
          <Pressable key={subject} accessibilityRole="button" accessibilityState={{ selected: informationSubject === subject }}
            style={[s.filter, informationSubject === subject && s.filterSelected]} onPress={() => setInformationSubject(subject)}>
            <Text style={[s.actionText, informationSubject === subject && s.filterTextSelected]}>
              {label} ({informationEntries.filter((e) => e.source.split("/")[2] === subject).length})
            </Text>
          </Pressable>
        ))}
        {informationEntries.filter((e) => e.source.split("/")[2] === informationSubject).map((e) => {
          const grade = e.passageId.match(/-G([1-7])-/)[1];
          const fixture = e.art === "baobab" ? informationFixtures[0] : { informationEntry: e };
          return <Action key={e.passageId} label={`Grade ${grade} · ${e.title}`} onPress={() => setSelected(fixture)} />;
        })}
        <Text style={s.title}>Short stories · {storyEntries.length} passages</Text>
        <Text style={s.body}>Choose a subject and grade. Approved banners are retained; missing artwork has a fixed 2:1 placeholder.</Text>
        {[
          ["enghl", "English Home Language"], ["engfal", "English First Additional Language"],
          ["afrhl", "Afrikaans Home Language"], ["afrfal", "Afrikaans First Additional Language"],
        ].map(([subject, label]) => (
          <Pressable key={subject} accessibilityRole="button" accessibilityState={{ selected: storySubject === subject }}
            style={[s.filter, storySubject === subject && s.filterSelected]} onPress={() => setStorySubject(subject)}>
            <Text style={[s.actionText, storySubject === subject && s.filterTextSelected]}>
              {label} ({storyEntries.filter((e) => e.source.split("/")[2] === subject).length})
            </Text>
          </Pressable>
        ))}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {["1", "2", "3", "4", "5", "6", "7"].map((grade) => (
            <Pressable key={grade} accessibilityRole="button" accessibilityState={{ selected: storyGrade === grade }}
              style={[s.filter, storyGrade === grade && s.filterSelected]} onPress={() => setStoryGrade(grade)}>
              <Text style={[s.actionText, storyGrade === grade && s.filterTextSelected]}>{grade}</Text>
            </Pressable>
          ))}
        </View>
        {storyEntries.filter((e) => e.source.split("/")[2] === storySubject && e.passageId.includes("-G" + storyGrade + "-")).map((e) =>
          <Action key={e.passageId} label={e.title + (e.art ? " · Illustrated" : "")} onPress={() => setSelected({ storyEntry: e })} />
        )}
        <Text style={s.title}>Drama · {dramaEntries.length} passages</Text>
        <Text style={s.body}>Theatre-style stage and radio drama previews. Choose a language subject.</Text>
        {[
          ["enghl", "English Home Language"], ["engfal", "English First Additional Language"],
          ["afrhl", "Afrikaans Home Language"], ["afrfal", "Afrikaans First Additional Language"],
        ].map(([subject, label]) => (
          <Pressable key={subject} accessibilityRole="button" accessibilityState={{ selected: dramaSubject === subject }}
            style={[s.filter, dramaSubject === subject && s.filterSelected]} onPress={() => setDramaSubject(subject)}>
            <Text style={[s.actionText, dramaSubject === subject && s.filterTextSelected]}>
              {label} ({dramaEntries.filter((e) => e.source.split("/")[2] === subject).length})
            </Text>
          </Pressable>
        ))}
        {dramaEntries.filter((e) => e.source.split("/")[2] === dramaSubject).map((e) =>
          <Action key={e.passageId} label={`Grade ${e.passageId.match(/-G([1-7])-/)[1]} · ${e.title}`} onPress={() => setSelected({ dramaEntry: e })} />
        )}
        <Text style={s.title}>Instructions · pilot</Text>
        <Text style={s.body}>Approved numbered-step design — inspect the real paper boat passage and question.</Text>
        {instructionFixtures.map((f) => <Action key={f.id} label="Grade 5 · How to make a paper boat" onPress={() => setSelected(f)} />)}
        <Action label="Open connected learner" onPress={() => setConnected(true)} />
        <Action label="Open sample home" onPress={onClose} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7E6" },
  menu: { padding: 20, gap: 12, width: "100%", maxWidth: 680, alignSelf: "center" },
  title: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 25, color: WRAGGIES.teal },
  body: { fontFamily: "NunitoSans_400Regular", fontSize: 16, color: WRAGGIES.ink },
  action: { borderRadius: 14, backgroundColor: WRAGGIES.gold, padding: 14 },
  actionText: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: WRAGGIES.ink },
  filter: { borderRadius: 14, borderWidth: 1, borderColor: "#C7DAD3", backgroundColor: "#FFF7E6", padding: 12 },
  filterSelected: { backgroundColor: WRAGGIES.teal, borderColor: WRAGGIES.teal },
  filterTextSelected: { color: "#FFF7E6" },
  header: { backgroundColor: WRAGGIES.teal, flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  close: { backgroundColor: "#FFF7E6", borderRadius: 14, padding: 8 },
  track: { flex: 1, height: 12, backgroundColor: "#A9D0C9", borderRadius: 9, overflow: "hidden" },
  fill: { width: "40%", height: "100%", backgroundColor: WRAGGIES.gold },
  counter: { color: "#FFF7E6", fontFamily: "NunitoSans_800ExtraBold", fontSize: 16 },
  notice: { color: "#526D67", textAlign: "center", fontSize: 11, padding: 4 },
});
