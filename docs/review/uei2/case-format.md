# Made-up children for the UEI pilots: the case format

Used by the development cases (`data/simulation/uei/dev-cases.json`) and by the separate holdout. A case says what is **true** about a
made-up child and how the child answers. It never says what the app should conclude, and it never mentions an app rule or number.

```json
{
  "version": 1,
  "cases": [
    {
      "id": "D-001",
      "area": "decimals-compare | afrikaans-plurals | fractions",
      "language": "en | af",
      "story": "One or two sentences for a person to read.",
      "truth": {
        "difficulty": true,
        "reason": "a reason name below, or other, or null when there is no difficulty",
        "earlierGap": false,
        "learns": "first-explanation | second-explanation | never | not-needed",
        "remembers": true
      },
      "phases": [
        { "fromDay": 0, "answers": { "how": "whole-number", "slip": 0.05, "guess": 0 } },
        { "when": "taught", "answers": { "how": "right", "slip": 0.05, "guess": 0 } }
      ],
      "days": [0, 1, 3, 8, 15, 29],
      "usesHelp": "never | when-wrong | always"
    }
  ]
}
```

- `phases`: the last phase that has started is used. `fromDay` counts days; `"when": "taught"` starts when the explanation named in
  `learns` has been shown; `"when": "forgot"` starts with its own `"afterDays"` counted from being taught.
- `slip`: the chance of a careless wrong answer where the child would be right. `guess`: the chance of a blind choice instead of `how`.
- `answers.exact` (optional): `{ "<question id>": "<option letter, or the answer as the question file writes it>" }`. It goes first.
- Reasons for `afrikaans-plurals`, as `how`: `right`, `always-doubles` (boot, _bootte_), `never-doubles` (pot, _pote_), `keeps-both-vowels`
  (_boote_), `adds-s` (_boots_), `does-not-know-the-word`, `guess`.
- Reasons for `decimals-compare`, as `how`: `right`, `whole-number` (0,35 is more than 0,4 because 35 is more than 4), `shorter-is-larger`,
  `first-digit-only` (0,42 and 0,45 look the same), `zero-at-the-end-counts` (0,50 is more than 0,5), `sign-backwards`, `tenths-unknown`
  (the earlier step is missing), `does-not-read-the-story`, `guess`.
- `fractions` cases use `right`, `guess`, `add-tops-and-bottoms`, `bigger-bottom-is-bigger`. They are the control.

## Clarifications

- The order of the list of phases decides. Once a child is taught, a later entry wins over an earlier `fromDay` phase, also when that
  earlier phase's day comes after the teaching.
- `remembers` is not scored when `learns` is `never` or `not-needed`. Write the forgetting itself as a `forgot` phase: a later check is
  scored against what the child can do on that day.
- A second explanation is another one than before about the same thing. The same scene or lesson again teaches nothing new.
- Nobody could tell the reason from the answers when it is `guess` or `other`. Such a case is never scored as a miss for not naming a
  reason. Naming one there is the error. `does-not-read-the-story` can be told by comparing stories with sums, which the app does. It is
  scored once there were enough answers for that, and is "not observed" before.
- A child who improves without the app has `difficulty: true`, `learns: "not-needed"` and a later `fromDay` phase.

A simulated result says how the software behaves. It is never proof that a child learns.
