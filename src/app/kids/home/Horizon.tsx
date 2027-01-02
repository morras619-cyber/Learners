"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { horizon, destinations } from "../../../../mobile/horizon.cjs";
import portrait from "../../../../mobile/assets/horizon/portrait.webp";
import landscape from "../../../../mobile/assets/horizon/landscape.webp";
import plaque from "../../../../mobile/assets/horizon/sign.webp";
import board from "../../../../mobile/assets/horizon/mission.webp";
import gold from "../../../../mobile/assets/premium/gold.png";
import logo from "../../../../mobile/assets/brand/Wraggies-Wordmark.png";
import bird from "../../../../mobile/assets/cape/bird-look.webp";
import flight from "../../../../mobile/assets/cape/bird-up.webp";
import css from "./Horizon.module.css";
import lion from "../../../../mobile/assets/mascots/optimised/lion-neutral.webp";
import lionBlink from "../../../../mobile/assets/workshop/lion-blink.webp";
import elephant from "../../../../mobile/assets/mascots/optimised/elephant-neutral.webp";
import elephantBlink from "../../../../mobile/assets/workshop/elephant-blink.webp";
import fox from "../../../../mobile/assets/mascots/optimised/fox-neutral.webp";
import foxBlink from "../../../../mobile/assets/workshop/fox-blink.webp";
import giraffe from "../../../../mobile/assets/mascots/optimised/giraffe-neutral.webp";
import giraffeBlink from "../../../../mobile/assets/workshop/giraffe-blink.webp";
import owl from "../../../../mobile/assets/mascots/optimised/owl-neutral.webp";
import owlBlink from "../../../../mobile/assets/workshop/owl-blink.webp";
import panda from "../../../../mobile/assets/mascots/optimised/panda-neutral.webp";
import pandaBlink from "../../../../mobile/assets/workshop/panda-blink.webp";
import penguin from "../../../../mobile/assets/mascots/optimised/penguin-neutral.webp";
import penguinBlink from "../../../../mobile/assets/workshop/penguin-blink.webp";
import rabbit from "../../../../mobile/assets/mascots/optimised/rabbit-neutral.webp";
import rabbitBlink from "../../../../mobile/assets/workshop/rabbit-blink.webp";
import rhino from "../../../../mobile/assets/mascots/optimised/rhino-neutral.webp";
import rhinoBlink from "../../../../mobile/assets/workshop/rhino-blink.webp";
import zebra from "../../../../mobile/assets/mascots/optimised/zebra-neutral.webp";
import zebraBlink from "../../../../mobile/assets/workshop/zebra-blink.webp";
import practice from "../../../../mobile/assets/adventure/practice.webp";
import exams from "../../../../mobile/assets/adventure/exams.webp";
import homework from "../../../../mobile/assets/adventure/homework.webp";
import world from "../../../../mobile/assets/adventure/world.webp";
import plan from "../../../../mobile/assets/adventure/plan.webp";
import club from "../../../../mobile/assets/adventure/club.webp";
const faces = {
  lion: [lion, lionBlink],
  elephant: [elephant, elephantBlink],
  fox: [fox, foxBlink],
  giraffe: [giraffe, giraffeBlink],
  owl: [owl, owlBlink],
  panda: [panda, pandaBlink],
  penguin: [penguin, penguinBlink],
  rabbit: [rabbit, rabbitBlink],
  rhino: [rhino, rhinoBlink],
  zebra: [zebra, zebraBlink],
};
const icons = [practice, exams, homework, world, plan, club];
type Props = {
  af: boolean;
  avatar: string;
  greeting: string;
  grade: string;
  /** The mission board's heading: Today's adventure, Adventure done! or the plain welcome. */
  title: string;
  mission: string;
  action: string;
  target: string;
  calendar: string;
  account: ReactNode;
  warning: string | false;
  pizzaShop?: boolean;
  /**
   * The intelligent homepage (A-PLN-2, INTELLIGENT_HOME; off by default). Absent, the scene is
   * exactly as before. Present: the six LE2 destinations with their own words and links (null =
   * not built yet: an honest notice, never a dead link), and an equally clear alternative to the
   * invitation that only moves to the destinations.
   */
  le2?: {
    labels: string[];
    links: (string | null)[];
    somethingElse: { label: string; name: string };
    notReady: string;
    close: string;
  };
};
function NavIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}
export function Horizon({
  af,
  avatar,
  greeting,
  grade,
  title,
  mission,
  action,
  target,
  calendar,
  account,
  warning,
  pizzaShop,
  le2,
}: Props) {
  const stage = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState(0);
  const [size, resize] = useState<[number, number]>();
  useEffect(() => {
    const el = stage.current!;
    const observer = new ResizeObserver(([entry]) =>
      resize([entry.contentRect.width, entry.contentRect.height]),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const t = (en: string, afrikaans: string) => (af ? afrikaans : en);
  // Soft hyphens mark where the Afrikaans compounds may break on narrow tiles.
  const labels =
    le2?.labels ??
    (af
      ? [
          "Oefen\u00adsentrum",
          "Eksamen\u00adsentrum",
          "Huiswerk\u00adhulp",
          "Wraggies-wêreld",
          "Studie\u00adplan",
          "My klubhuis",
        ]
      : [
          "Practice Centre",
          "Exam Centre",
          "Homework Helper",
          "Wraggies World",
          "Study plan",
          "My clubhouse",
        ]);
  // Wraggies World opens the Pizza Shop where it is switched on (test environment).
  const links = le2?.links ?? [
    "#subjects",
    null,
    null,
    pizzaShop ? "/kids/world/pizza" : null,
    "/kids/study",
    "/kids/dress-up",
  ];
  const item = (index: number, contents: ReactNode, isFirstTile = false) => {
    const href = links[index];
    // A-PLN-2: the first destination tile is the target of "Something else" and "Choose"
    // (never set with the switch off, and only on the tile, not the bottom menu).
    const anchor = le2 && isFirstTile ? { id: "destinations" } : {};
    return href ? (
      <a href={href} {...anchor}>
        {contents}
      </a>
    ) : (
      <button
        {...anchor}
        type="button"
        onClick={() => {
          setNotice(index);
          dialog.current?.showModal();
        }}
      >
        {contents}
      </button>
    );
  };
  // A same-page jump does not move keyboard focus by itself, so move it to the first
  // destination: a screen reader then announces a real choice.
  const toDestinations = (href: string) =>
    href === "#destinations"
      ? () => requestAnimationFrame(() => document.getElementById("destinations")?.focus())
      : undefined;
  const [face, blink] = Object.hasOwn(faces, avatar)
    ? faces[avatar as keyof typeof faces]
    : faces.rhino;
  const [width, height] = size ?? [390, 844];
  const g = horizon(width, height);
  const { sign, nav, rail, buddy } = g;
  const birdSize = rail * 0.32;
  // Documented exception (WUI6R): on the smallest landscape screens (568×320) the mission
  // board is too short for three lines and a button, so it shows the title and the button,
  // at no less than 12px, and the progress line is read out but not shown.
  const short = g.mission.height < 90;
  return (
    <section id="dashboard" className={css.stage} ref={stage} aria-label={t("Home", "Tuis")}>
      {size && (
        <>
          <Image
            className={css.box}
            style={g.backdrop}
            src={g.wide ? landscape : portrait}
            alt=""
            loading="eager"
          />
          <Image
            className={css.box}
            style={{ ...g.logo, objectFit: "contain" }}
            src={logo}
            loading="eager"
            alt="Wraggies — Nou verstaan ek!"
          />
          <div
            className={css.box}
            style={{ ...buddy, overflow: "hidden" }}
            data-animal={Object.hasOwn(faces, avatar) ? avatar : "rhino"}
          >
            <div className={css.actor} style={{ bottom: avatar === "rhino" ? "-4%" : "-2%" }}>
              <Image
                src={face}
                alt=""
                loading="eager"
                sizes="(orientation: portrait) 60vw, 40vw"
                fill
              />
              <Image
                src={blink}
                alt=""
                loading="eager"
                sizes="(orientation: portrait) 60vw, 40vw"
                fill
              />
            </div>
          </div>
          <div
            className={css.bird}
            style={{
              width: birdSize,
              height: birdSize,
              top: rail - birdSize * 0.82,
              left: width * (g.wide ? 0.43 : 0.6) - birdSize * 0.43,
            }}
          >
            <Image
              src={bird}
              alt=""
              loading="eager"
              sizes="(orientation: portrait) 60vw, 40vw"
              fill
            />
            <Image
              src={flight}
              alt=""
              loading="eager"
              sizes="(orientation: portrait) 60vw, 40vw"
              fill
            />
          </div>
          {[0.28, 0.72].map((x) => (
            <div
              key={x}
              className={css.box}
              style={{
                left: sign.left + sign.width * (x - 0.015),
                top: 0,
                width: sign.width * 0.03,
                height: sign.top + 1,
                background: "#c17631",
              }}
            />
          ))}
          <div className={css.sign} style={sign}>
            <Image alt="" src={plaque} sizes="60vw" fill />
            <h1 style={{ fontSize: sign.width * Math.min(0.105, 1.12 / greeting.length) }}>
              {greeting}
            </h1>
            <span style={{ fontSize: Math.max(14, sign.width * 0.064) }}>{grade}</span>
          </div>
          <div
            className={css.account}
            style={{ ...g.control, fontSize: Math.min(21, g.control.width * 0.15) }}
          >
            {account}
          </div>
          {warning && (
            <div
              role="note"
              aria-label={warning}
              title={warning}
              className={css.warning}
              style={{ top: g.logo.top + g.logo.height, left: g.logo.left, minWidth: g.logo.width }}
            >
              {t("Prototype", "Prototipe")}
            </div>
          )}
          {le2 ? (
            // A-PLN-2: the same wooden board, with two choices side by side: the invitation and
            // an equally clear "something else" that only moves to the six destinations.
            <div className={`${css.mission} ${css.invite}`} style={g.mission} data-board>
              <Image
                loading="eager"
                alt=""
                src={board}
                sizes="(orientation: portrait) 100vw, 45vw"
                fill
              />
              <div
                className={short ? css.short : g.mission.height >= ROOMY ? css.roomy : undefined}
                style={{ fontSize: boardFont(g.mission, short) }}
              >
                <strong>{title}</strong>
                {/* Only as many lines of the topic as fit above the 48px buttons; the full words
                    stay for screen readers (and the topic page shows the whole name). */}
                <span style={{ WebkitLineClamp: boardLines(g.mission, short) }}>{mission}</span>
                <p className={css.choices} data-board-choices>
                  <a href={target} className={css.go} onClick={toDestinations(target)}>
                    <Image alt="" src={gold} sizes="60vw" fill />
                    <span>
                      {action} <span aria-hidden="true">→</span>
                    </span>
                  </a>
                  {target !== "#destinations" && (
                    <a
                      href="#destinations"
                      onClick={toDestinations("#destinations")}
                      className={css.other}
                      aria-label={le2.somethingElse.name}
                    >
                      {le2.somethingElse.label}
                    </a>
                  )}
                </p>
              </div>
            </div>
          ) : (
            <a className={css.mission} href={target} style={g.mission}>
              <Image
                loading="eager"
                alt=""
                src={board}
                sizes="(orientation: portrait) 100vw, 45vw"
                fill
              />
              <div
                className={short ? css.short : undefined}
                style={{
                  fontSize: short
                    ? Math.max(12, Math.min(g.mission.height * 0.17, g.mission.width * 0.06))
                    : Math.max(14, Math.min(g.mission.height * 0.14, g.mission.width * 0.044)),
                }}
              >
                <strong>{title}</strong>
                <span>{mission}</span>
                <b>
                  <Image alt="" src={gold} sizes="60vw" fill />
                  <span>{action} →</span>
                </b>
              </div>
            </a>
          )}
          {g.tiles.map((box, i) => {
            const size = Math.max(
              14,
              Math.min(box.height * 0.126, (box.width * 1.62) / labels[i].length),
            );
            // A label that needs two lines takes room from the picture rather than being cut.
            const lines = labels[i].length * size * 0.56 > box.width * 0.9 ? 2 : 1;
            const label = lines * size * 1.05 + 8;
            return (
              <div key={destinations[i]} style={{ ...box, fontSize: size }} className={css.tile}>
                {item(
                  i,
                  <>
                    <Image
                      alt=""
                      src={icons[i]}
                      style={{
                        height: `min(${box.height < 82 ? 66 : 73}%, ${box.height - label}px)`,
                      }}
                    />
                    <span>{labels[i]}</span>
                  </>,
                  i === 0,
                )}
              </div>
            );
          })}
          <Link
            prefetch={false}
            href="/kids/calendar"
            data-board-calendar
            className={css.calendar}
            style={{
              ...g.calendar,
              fontSize: Math.max(14, Math.min(g.calendar.height * 0.31, g.calendar.width * 0.055)),
            }}
          >
            <Image
              alt=""
              src={plan}
              style={{ width: g.calendar.height * 0.78, height: g.calendar.height * 0.68 }}
            />
            <span>
              {t("My calendar", "My kalender")}
              <small>{calendar}</small>
            </span>
          </Link>
          <nav
            className={css.nav}
            style={{
              ...nav,
              fontSize: Math.max(14, Math.min(nav.width * 0.029 + 1, nav.height * 0.24)),
            }}
          >
            <a href="#dashboard" aria-current="page">
              <NavIcon path="M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9" />
              {t("Home", "Tuis")}
            </a>
            {item(
              0,
              <>
                <NavIcon path="M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21" />
                {t("Learn", "Leer")}
              </>,
            )}
            {item(
              2,
              <>
                <NavIcon path="M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13" />
                {t("Homework", "Huiswerk")}
              </>,
            )}
            {item(
              3,
              <>
                <NavIcon path="M8 6H16Q20 6 22 18Q22 22 16 17H8Q2 22 2 18Q4 6 8 6ZM6 12H10M8 10V14M15 13H15.2M17 11H17.2" />
                {t("World", "Wêreld")}
              </>,
            )}
            <a href="#profile">
              <NavIcon path="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z" />
              {t("My space", "My ruimte")}
            </a>
          </nav>
          <dialog className={css.notice} ref={dialog} aria-labelledby="centre-name">
            <Image alt="" src={icons[notice]} width={164} />
            <h2 id="centre-name">{labels[notice]}</h2>
            <p>{le2?.notReady ?? t("Not connected yet.", "Nog nie gekoppel nie.")}</p>
            <form method="dialog">
              <button>{le2?.close ?? t("Close", "Maak toe")}</button>
            </form>
          </dialog>
        </>
      )}
    </section>
  );
}

/** The words' size on the wooden board (the same rule as the existing board). */
function boardFont(box: { width: number; height: number }, short: boolean) {
  return short
    ? Math.max(12, Math.min(box.height * 0.17, box.width * 0.06))
    : Math.max(14, Math.min(box.height * 0.14, box.width * 0.044));
}

/** A-PLN-2: a board at least this tall keeps its words clear of the wooden frame (.roomy). */
const ROOMY = 150;

/** A-PLN-2: how many lines of the topic fit between the one-line title and the 48px buttons. */
function boardLines(box: { width: number; height: number }, short: boolean) {
  const font = boardFont(box, short);
  const inside = box.height >= ROOMY ? 0.76 : 0.9; // the CSS insets: .roomy, or 5% top and bottom
  const words = box.height * inside - font * 1.2 - 48 - 4;
  return Math.max(1, Math.min(2, Math.floor(words / (Math.max(14, font * 0.8) * 1.1))));
}
