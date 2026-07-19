# alice

A grammatical reasoning engine. No model, no training, no randomness — the same
input always produces the same output, and every step can be traced.

That is the whole argument for it, and it is also what makes it *testable* the
way software is tested rather than *evaluated* the way models are. There is no
eval harness here, no held-out set, no significance testing against a benchmark.
There are assertions with expected results, and they run on every build.

## what is in here

| file | what it does |
|---|---|
| `src/icm.ts` | the Integrated Coherence Model — displacement scoring, mode detection, pattern extraction, return paths |
| `src/spectral-grammar.ts` | the spectral analysis — graph Laplacian over a text's term graph, windowed to control for length |
| `src/spec.ts` | the persona spec: notation, refusals, the design constraints it answers under |
| `test/icm.test.ts` | 26 assertions, plus a channel for known gaps that print without failing |

All four are dependency-free TypeScript. No imports beyond each other.

## running the tests

```
npx tsx test/icm.test.ts
```

Assertions are written from what the engine *claims* to do, not from what it
currently returns. A test that records present behaviour cannot fail, and so
cannot tell you anything — some of these were expected to fail when first
written, and did.

Known limitations are recorded through a separate `gap()` channel rather than
being quietly deleted or left as failures. Inflection is the honest example:
`move` does not match "moving", because English drops the silent e and no rule
anchored on the whole word reaches it. Stemming would catch that and introduce
worse errors — strip the e from `see` and `se` matches *second*, *sense*,
*seven*. The gap is printed on every run instead of being papered over.

## a note on what this is not

This engine is deterministic, which is a real property and a limited one. It
does not understand text. It matches keywords at word starts, scores them, and
composes the result grammatically. The value is that you can always say exactly
why it produced what it produced — not that what it produced is insightful.

`detectMode` returns `undetermined` rather than a mode when nothing matches. It
used to return `ground`, the framework's best state, for text it could not read
at all; that is a false positive on the kindest possible reading, and reporting
the absence of a mode is more honest than inventing one.

## relationship to phronesis.world

A copy of this engine runs live at [phronesis.world](https://phronesis.world),
behind `/api/icm` and the clarity tools. The site keeps its own working copy —
this repository is the standalone, documented version. If the two drift, the
site is the one that is actually serving requests.
