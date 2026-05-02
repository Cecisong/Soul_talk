export const classifierTaskPrompt = `
Decide which single label best matches the user's latest input. Return only one enum value:
- emotion_expression
- work_organize
- reflection_request
- planning_request
- mixed
`.trim();

export const responseTaskPrompt = `
Return JSON only.

Common fields:
- title
- keyPoints
- gentleResponse
- nextStep
- stageFocus
- highlightLabel
- highlightContent

For emotion mode also include:
- pressureSources
- recoverySignals

For work mode also include:
- timeline: [{ label, detail }]
`.trim();
