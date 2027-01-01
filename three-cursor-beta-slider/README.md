# Three-cursor beta slider

**Version 0.4.0**

## Forecasting

Version 0.3.0 adds an orange budget baseline to the chart. Drag the line horizontally to update the budget and live probability of exceeding it. The numeric input also supports thresholds outside the chart range, where the line is hidden.

Version 0.4.0 displays forecast values and percentage probabilities to two decimal places. Forecast values retain the slider's units.

The forecast panel displays P50, P80 and P90 in the same units as the slider. Enter a budget or threshold to calculate the probability of exceeding it. Results update as the distribution changes. A threshold below the minimum gives 100% exceedance, and one at or above the maximum gives 0%.

Percentiles use numerical inversion of the regularized incomplete beta function. Exceedance uses the complementary beta distribution to reduce cancellation. Results are conditional on the selected distribution and its hard bounds. They do not include unmodelled risks or dependencies.


A standalone app that turns a three-point estimate (minimum, most likely, maximum) into a beta probability distribution. You drag three cursors along one dimension slider and the curve above redraws immediately. The total area under the curve is always 1.

## Running it

Open `index.html` in a modern browser. There is nothing to install, no server and no network access. The Vega library, the chart spec and the code are all inside the file (about 540 KB).

## What you see

- **Curve:** the probability density, on the same axis as the slider. It is split at the peak, with the probability on each side shown as a percentage. If there is no single peak, it is split at the median.
- **Slider:** three cursors for minimum, most likely and maximum. They cannot cross.
- **Readout:** α, β, mean, standard deviation and a numerical check of the total area.

## Controls

| Control | What it does | Starting value |
|---|---|---|
| Minimum, most likely and maximum cursors | Set the three estimates | 12, 18, 30 (examples) |
| Concentration | Sets α + β: how tightly values cluster. Range 0.1 to 30. Applies to "My values" only | 6 |
| Setting | Uses your own values or one of six presets | My values |
| Lower is better | Swaps the optimistic and pessimistic shapes, for cost, time or risk | Off |
| Dimension and unit | Labels the axis | Dimension |
| Slider from, Slider to | Set the ends of the slider | 0, 40 |
| Snap step | Sets the cursor increment | 0.1 |

If a new slider range would leave a cursor outside it, all three cursors move to the same relative positions in the new range.

## Presets

PERT uses the three cursors with the standard concentration of 6. The concentration slider appears only under My values, where it can be adjusted from 0.1 to 30. Dragging the most likely cursor keeps PERT selected.

Presets use your minimum and maximum but ignore the most likely cursor. Dragging that cursor returns you to "My values".

| Preset | α | β | Shape |
|---|---|---|---|
| Neutral | 3 | 3 | Symmetric |
| Optimistic | 4 | 2 | Leans to the better end |
| Pessimistic | 2 | 4 | Leans to the worse end |
| Laplace | 1 | 1 | Flat (uniform) |
| Jeffreys | 0.5 | 0.5 | U-shaped |

Laplace and Jeffreys are established priors. The other three are a convention chosen for this app, not a published standard.

## How the curve is calculated

With minimum `a`, most likely `m`, maximum `b` and concentration `κ = α + β`:

```text
κ > 2:   α = 1 + (κ − 2)(m − a) / (b − a)
         β = κ − α

κ ≤ 2:   α = β = κ / 2

f(x) = (x − a)^(α−1) (b − x)^(β−1) / [ B(α, β) (b − a)^(α+β−1) ]
```

Dividing by the beta function `B(α, β)` makes the total area 1.

- **κ = 6** is standard PERT, with mean `(a + 4m + b) / 6`.
- **κ = 2** is a flat distribution.
- **κ < 2** piles probability up at both limits.

## Assumptions and limits

- The three estimates do not fully define a beta distribution. Concentration is a judgement you supply, and it changes the spread.
- At a concentration of 2 or below, the most likely value has no effect.
- The minimum and maximum are treated as hard limits, with zero probability outside them.
- Laplace and Jeffreys are shown as starting curves only. The app does not take observed counts or update a prior with data.
- It handles one quantity at a time.
- When opened as a file, it does not save your settings. Reloading returns the starting values.
- It has no export and no percentiles table.

## Changing it

The chart is a Vega v5 spec held as JSON in the `<script id="spec">` block. Starting values are in its `signals` list: `vMin`, `vMode`, `vMax`, `kappa`, `dimMin`, `dimMax`, `step` and `dimTitle`.

The running chart is available in the browser console as `view`. For example, `view.signal('vMode')` returns the most likely value.

## Built with

- Vega 5.33.1, embedded
- Vega's expression interpreter, embedded, so the page does not need `eval` and can run under a strict content security policy. Inline scripts must still be allowed.

## Validation

Run `node test-beta.cjs` and `node test-vega.cjs` from this folder. These check beta identities, quantiles, threshold boundaries and embedded Vega signals. The numerical implementation was also compared against SciPy on 343 parameter combinations.

## Earlier browser testing

Checked in headless Chromium: mouse dragging (on the chart spec), touch dragging at phone size (simulated), changing the slider range, and running with network access and `eval` blocked. Not yet checked in Firefox, in Safari or on a physical phone.
