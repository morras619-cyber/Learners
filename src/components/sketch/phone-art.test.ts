/**
 * LE2.14: the phone's Sketchbook pictures are the website's own. The phone app is a separate
 * package and cannot read the website's files, so it holds copies; this keeps them identical.
 * After changing an icon or a picture here: UPDATE_PHONE_ART=1 npx vitest run <this file>.
 */
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SubjectIcon } from "@/components/kids/icons";
import { NOTE_ICONS } from "@/components/sketch/note-icons";

const WEB = "public/sketch";
const PHONE = "mobile/assets/sketch";
const ICONS = "mobile/sketchIcons.json";
const update = process.env.UPDATE_PHONE_ART === "1";

const CODES =
  "MATH NST NS SSG SSH LS ENGHL ENGFAL AFRHL AFRFAL EMS LO TECH CADANCE CADRAMA CAMUSIC CAVISUAL".split(
    " ",
  );
const drawing = (code: string) =>
  renderToStaticMarkup(createElement(SubjectIcon, { code }))
    .replace(/ (class|aria-hidden|focusable)="[^"]*"/g, "")
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');

describe("the phone's Sketchbook art", () => {
  it("every picture is the website's own file", () => {
    const files = readdirSync(WEB).sort();
    if (update) for (const f of files) copyFileSync(`${WEB}/${f}`, `${PHONE}/${f}`);
    expect(readdirSync(PHONE).sort()).toEqual(files);
    for (const f of files)
      expect(readFileSync(`${PHONE}/${f}`).equals(readFileSync(`${WEB}/${f}`)), f).toBe(true);
  });

  it("the destination and subject icons are the website's own drawings", () => {
    const now = {
      notes: NOTE_ICONS,
      subjects: Object.fromEntries(CODES.map((code) => [code, drawing(code)])),
    };
    if (update) writeFileSync(ICONS, JSON.stringify(now, null, 2) + "\n");
    expect(JSON.parse(readFileSync(ICONS, "utf8"))).toEqual(now);
  });
});
