import { callReviewer, type ModelConfig } from "./call.js";
import { NO_PARTS, renderReviewPrompt, type PromptParts } from "./prompt.js";
import type { Reviewer, ReviewRequest, ReviewResult } from "./types.js";

/** no memory between calls, so run-to-run variation is attributable to the model alone */
export class StatelessReviewer implements Reviewer {
  /** parts only matter for holdBack, which adds the hold-back sentence at re-review (ablation arm +H) */
  constructor(
    private readonly model: ModelConfig,
    private readonly parts: PromptParts = NO_PARTS,
  ) {}

  review(request: ReviewRequest): Promise<ReviewResult> {
    return callReviewer(this.model, renderReviewPrompt(request, null, this.parts));
  }
}
