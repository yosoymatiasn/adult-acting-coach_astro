# Adult Acting Coach

This repository runs Sara Rogers Acting's public website for adult classes,
workshops, showcases, and coaching in South Florida. The [README](README.md)
covers the Astro project, schedule data, and Netlify Forms.

## Branch and review workflow

- Start each update on a dedicated `codex/<update>` branch from local `dev`.
  Check the current branch and working tree before editing.
- Commit the verified update on that branch and give Matías the branch name,
  preview link when available, and verification results.
- After Matías confirms the update, merge it into local `dev`. Use a
  fast-forward when possible. Matías handles merges to `main`, pushes to
  GitHub, and deploys when he is ready.

## Engineering briefs

The project manager owns scope, acceptance, and communication with Matías.
The lead engineer owns the implementation and its verification. The lead can
delegate a focused piece of work to a junior engineer and is responsible for
reviewing the result.

Include the outcome, the relevant project context, and observable acceptance
criteria in each brief. Give the engineer a way to check their own work using
the smallest repeatable test that fits the task. Capture the baseline where
possible, then rerun the same check after the change. Use a local browser
preview for layout or interaction work and mock form responses for registration
testing.

- [Give your agent a laboratory](https://brianlovin.com/writing/give-your-agent-a-laboratory-jH5ryjC)
- [Give your agent a stopwatch](https://brianlovin.com/writing/give-your-agent-a-stopwatch-zNa2M3o)
- [How to get dangerously good with AI agents](https://x.com/gregisenberg/status/2128546860163879229)

## Verification

- Follow the README for local setup. Run `npm test` and `npm run build`
  before handing off code changes.
- For UX changes, check a narrow phone viewport, a desktop viewport, and
  keyboard navigation through the affected flow. Report what you observed
  and what still needs live or physical-device verification.
- Use the existing class and showcase data for schedule changes. Preserve the
  Eastern-time enrollment cutoff and the static Netlify registration form
  definition when touching those paths.
