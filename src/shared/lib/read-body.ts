import "server-only";

// 20 000 characters take at most 120 KB when JSON escapes each one as \uXXXX.
export const MAX_BODY_BYTES = 128 * 1024;

/** Reads the body and stops at the limit, even without a Content-Length header. */
export async function readLimitedBody(request: Request): Promise<string | null> {
  if (!request.body) return "";

  const decoder = new TextDecoder();
  let size = 0;
  let body = "";

  const reader = request.body.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(part.value, { stream: true });
  }

  return body + decoder.decode();
}
