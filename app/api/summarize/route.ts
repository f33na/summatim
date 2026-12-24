export { handleSummarize as POST } from "@/features/summarize-meeting/server";

// Longer than the model timeout, so that the user gets our error and not the platform's.
export const maxDuration = 60;
