---
name: review-spec-completeness-trial
description: Compatibility entry for review-spec-source-readiness. Use when the legacy review-spec-completeness-trial name is explicitly requested.
---

# Compatibility entry

Read and follow [review-spec-source-readiness](../review-spec-source-readiness/SKILL.md). This alias uses the same workflow, readiness rules and independent-review gates. Preserve existing review roots and history when resuming; new reviews default to `reviews/source-readiness/<review-id>/`. Do not run a separate legacy workflow. Existing script paths forward to the canonical implementation.
