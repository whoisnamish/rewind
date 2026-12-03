/**
 * Short tips the cursor buddy says when you point at a case.
 * Keyed by case id. Plain text, one or two short sentences.
 */
export const BUDDY_HINTS: Record<string, string> = {
  'mckinsey-purdue': "Next up: Dentsu and the Tokyo 2020 Olympics, another Advisor's Dilemma. Coming soon.",
};

export function buddyHint(caseId: string): string | undefined {
  return BUDDY_HINTS[caseId];
}
