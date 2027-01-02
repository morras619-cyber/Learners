/**
 * The words of an answer. A long number ("806 768 423") stays whole on its line; only when even
 * that does not fit (very large text on a phone) it goes on below, between groups of three and
 * never in the middle of one.
 */
import { Fragment } from "react";
import { FractionText } from "./ui";

const NBSP = "\u00a0";

export function ChoiceText({ text }: { text: string }) {
  if (!text.includes(NBSP)) return <FractionText text={text} />;
  return text.split(" ").map((piece, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="inline-block max-w-full">
        {piece.split(NBSP).map((group, k) => (
          <Fragment key={k}>
            {k > 0 && (
              <>
                {NBSP}
                <wbr />
              </>
            )}
            <FractionText text={group} />
          </Fragment>
        ))}
      </span>
    </Fragment>
  ));
}
