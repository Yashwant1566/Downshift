# Prompts

## Product and implementation prompts

Use these prompts for repeatable AI-assisted work on the repository:

1. **Add a model safely**
   - Check official provider pricing and task-placement evidence.
   - Add source URLs and a checked date.
   - Add the model only if input/output prices are verified.
   - Mark missing batch, cache, or tier data as TODO rather than guessing.
   - Add focused cost-engine tests.

2. **Review a cost calculation**
   - Trace the stages in `shared/cost-engine.js`.
   - Verify percentages are converted once.
   - Verify routing shares sum to 100%.
   - Verify batch and committed discounts are not double counted.
   - Report unsupported assumptions separately.

3. **Add a feature**
   - Preserve browser-local draft behavior.
   - Keep `shared/cost-engine.js` deterministic and network-free.
   - Add validation at the form boundary and range checks in the engine.
   - Add the smallest test covering the behavior.

4. **Create submission content**
   - Base claims on repository code and recorded sources.
   - Distinguish verified behavior from roadmap claims.
   - Do not invent customer data or third-party validation.
