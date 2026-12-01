# Dice evaluation

Table rolls and the dice tool share the evaluator in `lib.js`. `NdS` draws N
independent integers from 1 through S and sums them. Thus `2d6` ranges from 2 to
12, with outcome counts `1,2,3,4,5,6,5,4,3,2,1` across the 36 ordered pairs.
Single-die tables, numeric side-count shorthand, percent dice and independent
rolls for each multipart column remain supported. Tables without a declared die
use their numbered ranges, or a uniform choice for an unnumbered entry list.
Declared dice on entry lists use one-based row numbers.

A result outside every table range throws an error containing the roll. Both
table UIs display that error; they never substitute the first row. An explicit
invalid dice specification also fails rather than falling back to an implicit
die. Empty tables still report that they have no entries.

The expression evaluator accepts D/W notation, percent dice, arithmetic,
parentheses and `kh`, `kl`, `dh`, `dl`. Counts and sides must be positive safe
integers. Keep/drop amounts must be nonnegative safe integers and are clamped
to the count. `kh0` and `kl0` keep nothing, including in the probability tool.
Zero-drop keeps all dice. The entire expression is validated before rolling;
syntax errors, division by zero and nonfinite arithmetic results are reported.
Multi-line and automatic imported batches validate all dice expressions before
adding results, and invalid requests do not create a successful history entry.

The execution limits are:

- 1,000 dice per expression and 1,000,000 sides per die.
- 1,024 characters and 100 tokens per expression.
- 100 rolls and 10,000 individual dice per batch or multipart table.
- 200,000 enumerated outcomes per expected-value calculation. Zero-kept,
  all-kept and one-sided dice use analytic shortcuts. Larger keep/drop
  calculations report a limit error rather than silently returning an
  inaccurate estimate.

The production default uses `Math.random`. Tests inject a deterministic random
function through the optional `{ random }` argument to `rollDice`,
`rollDiceExpression` and `rollTableEntry`; no seeded statistical sampling is
needed to establish the distribution.

```sh
node scripts/test-dice.mjs
npm test
npm run check
npm run build:public
```

The dice tests enumerate all 36 ordered `2d6` outcomes, check every face of
existing indexed single-die tables, verify multipart columns, and exercise the
actual dice and table page code for validation, batches, imported expressions,
zero-keep results and visible range errors. `npm test` includes these regressions
in the publication CI workflow.
