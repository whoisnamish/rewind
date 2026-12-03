/**
 * Short tips the cursor buddy says when you point at a case.
 * Keyed by case id. Plain text, one or two short sentences.
 */
export const BUDDY_HINTS: Record<string, string> = {
  'mckinsey-purdue': "Try Dentsu and the Tokyo 2020 Olympics next. It's another Advisor's Dilemma.",
  'dentsu-tokyo2020': "Liked this? McKinsey and Purdue is the other Advisor's Dilemma.",
};

export function buddyHint(caseId: string): string | undefined {
  return BUDDY_HINTS[caseId];
}
