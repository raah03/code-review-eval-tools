import { createHash } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readJson } from "casekit-core";
import { renderReviewPrompt } from "reviewbot";
import { cellLabel, type Cell } from "./grid.js";
import { buildRequest } from "./request.js";
import { ResultCellSchema, resultPath, runDir } from "./results.js";
import { ARM_CONFIG } from "./runner.js";
import type { StateCache } from "./state-cache.js";

export interface VerifyReport {
  checked: number;
  mismatches: string[];
}

const dirs = (path: string) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

/** rebuilds each stored cell's prompt and compares its sha256, so a harness change can't silently alter an
 *  evaluated prompt. history comes from the previous cell's findings, which is what the state store held */
export function verifyRun(datasetDir: string, runId: string, cache: StateCache): VerifyReport {
  const root = runDir(datasetDir, runId);
  const report: VerifyReport = { checked: 0, mismatches: [] };

  for (const caseId of dirs(root).filter((name) => name !== "state")) {
    for (const state of dirs(join(root, caseId))) {
      for (const arm of dirs(join(root, caseId, state))) {
        for (const file of readdirSync(join(root, caseId, state, arm))) {
          if (!/^r\d+\.json$/.test(file)) continue;
          const stored = readJson(ResultCellSchema, join(root, caseId, state, arm, file));
          const cell: Cell = stored.cell;
          const { request } = buildRequest(datasetDir, cell, cache);
          const { stateful, parts } = ARM_CONFIG[cell.arm];
          const previousStep = request.lineage.previousStep;

          let history = null;
          if (stateful && previousStep !== null) {
            const previousPath = resultPath(datasetDir, runId, { ...cell, state: previousStep });
            const previous = existsSync(previousPath)
              ? readJson(ResultCellSchema, previousPath).findings_parsed
              : null;
            if (previous === null) {
              report.mismatches.push(`${cellLabel(cell)}: no findings stored for ${previousStep}`);
              continue;
            }
            history = { previousFindings: previous, previousLabel: previousStep };
          }

          const sha = createHash("sha256")
            .update(renderReviewPrompt(request, history, parts))
            .digest("hex");
          report.checked++;
          if (sha !== stored.request.prompt_sha256) report.mismatches.push(cellLabel(cell));
        }
      }
    }
  }
  return report;
}
