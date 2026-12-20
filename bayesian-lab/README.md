# Bayesian Laboratory v0.3.0

Standalone static calculator. Open index.html or use GitHub Pages. No server or external dependencies. All calculations and evidence batches stay in page memory; refreshing resets the experiment.

## Modes
- Classic probability, odds and observed counts with Laplace/Jeffreys smoothing remain available.
- Beta learning: independently configure Beta(alpha,beta) parameters for the base rate P(H), likelihood P(E|H), and P(E|not H). Add successes and failures for each parameter. Uniform and Jeffreys presets set all three prior shapes; they do not modify observation counts.
- Apply batch as next prior adds counts to each prior and clears the counts, so the same batch is not automatically reapplied. The history shows applied batches. Reset restores the illustrative example.
- Exact conjugate updates: Beta(a+s,b+f), posterior mean a'/(a'+b'), equal-tailed 95% credible interval via regularized incomplete beta continued fraction and bisection. Shapes 0.25–1,000,000; counts 0–10,000; resulting shapes limited to 1,000,000. The density graphs are sampled approximations; endpoints for singular densities are not drawn.
- Monte Carlo: 20,000 seeded independent Gamma-ratio draws (log-space Marsaglia–Tsang sampler). The derived conditional probability for each draw is logistic(logit(P(H)) + log(P(E|H)/P(E|not H))). Report empirical mean, median and central 95% interval; the Fagan plot shows a systematic subsample of 120 draws and a dark line through posterior-mean inputs. Axis ranges expand with sampled values; the posterior axis is reversed.
- Predictive P(H|E,D) uses the ratio of integrated joint probabilities: E[p]E[a] / (E[p]E[a] + (1-E[p])E[b]), assuming independence of the three posterior parameters. The unweighted Monte Carlo distribution of P(H|E,parameters) measures parameter sensitivity under the training-data posterior, **not** the distribution of parameters updated by the new evidence E itself. The average of the ratios need not equal the ratio of averages. The transformed distribution is generally not Beta.

## Assumptions
Bernoulli/binomial observations within each row, independent parameter posteriors and representative historical counts. Base-rate counts should be representative of the target population, not artificially balanced case-control counts; conditional counts can be stratified by H. Do not double count observations; dependency, selection bias, time drift and uncertain labels require different models. Smoothing is not a remedy for biased data. User-defined priors may dominate small datasets. For a single binary event the predictive probability is not a credible interval for the event itself.

## Validate locally
Run `node bayesian-lab/beta-engine.test.js` from repository root. Nine numerical test groups cover conjugacy, sequential updates, Laplace equivalence, exact analytical quantiles, SciPy reference quantiles including extreme shapes, sampling moments, repeatability, nomogram collinearity, concentrated and diffuse distributions. The deterministic test uses fixed seeds, not a guarantee of Monte Carlo error for arbitrary parameters. No npm install required.

Example: Beta(2,8) base rate, Beta(1,1) likelihoods, 8/2 and 0/10 observed likelihood counts. Learned distributions are Beta(2,8), Beta(9,3), Beta(1,11). Predictive posterior = 9/13 = 69.230769%.

Run `node bayesian-lab/beta-ui.test.js` for a DOM-stub interaction smoke test covering classic modes, smoothing, sequential updates, validation, mode preservation, and generated chart markup. This is not a real-browser visual test.
