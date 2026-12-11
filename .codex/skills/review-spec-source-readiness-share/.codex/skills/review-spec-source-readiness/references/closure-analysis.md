# Closure Analysis

Use the complete active feature specification. A changed-slide-only review cannot reliably find cross-slide journey gaps.

## Coverage values

- `explicit`: the specification uniquely states the behavior.
- `partial`: some behavior is stated, but a material condition or outcome remains undecidable.
- `inferred`: the behavior is suggested only by layout, controls, sequence, convention, or prose implication.
- `absent`: an essential part of an established journey is missing.
- `not_applicable`: the dimension was considered and has a defensible reason not to apply.

Only `partial`, `inferred`, and materially relevant `absent` findings can become open questions.

## Affordance closure

For every visible or described control, determine whether the spec defines:

- trigger semantics and prerequisites;
- enablement and disabled reason;
- immediate feedback and intermediate state;
- successful effect and affected scope;
- cancel, close, back, retry, and destructive-action behavior where applicable.

A visible control is an anchor, not proof of its behavior. For example, a Delete icon supports asking about confirmation and deletion scope; it does not prove either answer.

## Transition closure

For every described state, identify incoming triggers, outgoing actions, guards, intermediate states, terminal states, and persistence. Look for missing behavior around cancellation, navigation away and return, refresh or restart, repetition, concurrent submission, and replacement versus duplication.

Do not create questions for theoretical transitions that the feature does not establish.

## Failure closure

Review only credible failures arising from declared inputs, external dependencies, quotas, authorization, destructive actions, or asynchronous processing. Consider validation, unsupported input, network or service failure, timeout, partial completion, authentication expiry, quota or credit failure, retry, rollback, and recovery when applicable.

One broad question such as "What happens on error?" is usually not actionable. Split questions when triggers, responsible decision owners, or downstream contracts differ. Keep related details together when one answer necessarily decides them as a unit.

## Journey closure

For each principal and meaningful alternate journey, determine whether the spec defines:

```text
precondition -> entry -> action -> intermediate state -> outcome -> continuation
                                  \-> failure -> recovery
```

Review cross-slide relationships, repeated actions, data persistence, roles or entitlements, device or locale branches, and the success state's next available actions. A journey gap is material when it prevents a unique contract or test oracle, creates a safety or data-loss ambiguity, or leaves a principal path unable to complete.

## Exhaustive four-pass audit

Perform and report these passes separately:

1. Journey pass: trace every known and reasonably implied route from entry through continuation, including alternate actions and return visits.
2. UI inventory pass: inspect every feature-related visible element and ask whether its purpose, availability, trigger, result, disabled/loading/selected state, dismissal, and relationship to nearby elements are defined.
3. Error and edge pass: consider invalid, empty, minimum, maximum, duplicate, repeated, destructive, interrupted, offline, service failure, timeout, partial completion, retry, and recovery behavior wherever applicable.
4. Experience pass: consider persistence, naming, ordering, localization, accessibility, permissions, account/project/device scope, concurrent changes, user feedback, and cross-surface consistency.

For every inventoried item, record internally whether it is explicit, not applicable, or represented by a question. Completeness means no item is silently skipped; it does not mean inventing unrelated technical failures.

## Question quality gate

Prefer one answerable missing decision over a bundle of prompts. A good question:

- names the exact trigger and state;
- contrasts the reasonable interpretations when helpful;
- records only facts supported by sources;
- explains which decision is missing and why it matters;
- names an appropriate answer source;
- avoids prescribing an answer.

Include convention-inferable behavior as P3 when it is user-visible and related to the feature. Exclude visual polish, implementation internals, and unrelated hypothetical failures only when their answer cannot change externally observable behavior, safety, or usability.
