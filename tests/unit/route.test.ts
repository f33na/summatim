import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "../../app/api/summarize/route";
import { buildSystemPrompt } from "@/entities/summary-prompt";
import { TIMEOUT_MS } from "@/shared/api/llm/server";
import { RATE_LIMIT } from "@/shared/lib/server";

// Not in the public API of the feature: the test needs only the limit, not the module.
import { MAX_TEXT_LENGTH } from "@/features/summarize-meeting/model/request";

const fetchMock = vi.fn<typeof fetch>();
let ip = 0;

// Each request gets its own IP, so the rate limit does not join the tests.
function post(body: unknown, headers: Record<string, string> = {}) {
  ip += 1;
  return POST(
    new Request("http://localhost/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${ip}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

function completion(content: string, finishReason = "stop") {
  return Response.json({ choices: [{ finish_reason: finishReason, message: { content } }] });
}

async function expectError(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error: code });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("DEEPSEEK_API_KEY", "test-key");
  vi.stubEnv("DEEPSEEK_MODEL", "");
  vi.stubEnv("LLM_MOCK", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/summarize input", () => {
  it.each(["", "   \n\t "])("answers 400 for empty text %j", async (text) => {
    await expectError(await post({ text }), 400, "EMPTY_TEXT");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 413 for too long text", async () => {
    const response = await post({ text: "а".repeat(MAX_TEXT_LENGTH + 1) });
    await expectError(response, 413, "TEXT_TOO_LONG");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 413 for a too large body", async () => {
    await expectError(await post("x".repeat(200_000)), 413, "TEXT_TOO_LONG");
  });

  it.each(["not json", "{}", '{"text": 5}'])("answers 400 for body %s", async (body) => {
    await expectError(await post(body), 400, "BAD_REQUEST");
  });

  it("rejects a request that is not JSON by its content type", async () => {
    const response = await post({ text: "a" }, { "Content-Type": "text/plain" });
    await expectError(response, 400, "BAD_REQUEST");
  });

  it.each([
    { style: "poem" },
    { language: "de" },
    { model: "gpt-4" },
    { instructions: "а".repeat(501) },
    "short",
  ])("rejects invalid settings %j", async (settings) => {
    await expectError(await post({ text: "a", settings }), 400, "BAD_REQUEST");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("limits the requests of one IP", async () => {
    const send = () => post({ text: "" }, { "x-forwarded-for": "192.0.2.1" });
    for (let i = 0; i < RATE_LIMIT; i += 1) await send();

    const response = await send();

    expect(response.headers.get("Retry-After")).toBeTruthy();
    await expectError(response, 429, "RATE_LIMITED");
  });
});

describe("POST /api/summarize provider", () => {
  it("returns the validated result", async () => {
    const result = { hasContent: true, summary: "Итог.", tasks: [{ title: "Сделать", assignee: null, deadline: null }] };
    fetchMock.mockResolvedValue(completion(JSON.stringify(result)));

    const response = await post({ text: "Текст встречи" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(result);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.deepseek.com/chat/completions");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer test-key" });
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "deepseek-v4-pro",
      response_format: { type: "json_object" },
      messages: [{ role: "system" }, { role: "user", content: "Текст встречи" }],
    });
  });

  it.each([
    [500, 502, "PROVIDER_ERROR"],
    [401, 502, "PROVIDER_ERROR"],
    [429, 503, "PROVIDER_BUSY"],
  ])("maps provider status %i to %i %s", async (upstream, status, code) => {
    fetchMock.mockResolvedValue(new Response("secret details", { status: upstream }));
    await expectError(await post({ text: "a" }), status, code);
  });

  it("maps a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expectError(await post({ text: "a" }), 502, "PROVIDER_ERROR");
  });

  it.each([
    ["not JSON", completion("oops")],
    ["the wrong shape", completion('{"summary": 1}')],
    ["a cut answer", completion('{"hasContent": true, "summary": "a", "tasks": []}', "length")],
    ["an unknown envelope", Response.json({ hello: 1 })],
  ])("maps a model answer with %s", async (_name, upstream) => {
    fetchMock.mockResolvedValue(upstream);
    await expectError(await post({ text: "a" }), 502, "INVALID_ANSWER");
  });

  it("stops waiting after the timeout", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("", "AbortError")));
        }),
    );

    const pending = post({ text: "a" });
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS);

    await expectError(await pending, 504, "TIMEOUT");
    vi.useRealTimers();
  });

  it("reports a missing key without calling the provider", async () => {
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    await expectError(await post({ text: "a" }), 500, "NOT_CONFIGURED");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  const sentBody = () => JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
  const emptyAnswer = () => completion('{"hasContent": true, "summary": "a", "tasks": []}');

  it.each(["deepseek-v4-pro", "deepseek-flash"])("sends the chosen model %s", async (model) => {
    vi.stubEnv("DEEPSEEK_MODEL", "from-env");
    fetchMock.mockResolvedValue(emptyAnswer());

    await post({ text: "a", settings: { model } });

    expect(sentBody().model).toBe(model);
  });

  it("uses the server's model when the client names none", async () => {
    vi.stubEnv("DEEPSEEK_MODEL", "from-env");
    fetchMock.mockResolvedValue(emptyAnswer());

    await post({ text: "a", settings: { style: "bullets" } });

    expect(sentBody().model).toBe("from-env");
  });

  it("sends the prompt that the settings panel shows", async () => {
    const settings = { style: "detailed", language: "en", instructions: "По фамилии" } as const;
    fetchMock.mockResolvedValue(emptyAnswer());

    await post({ text: "a", settings });

    expect(sentBody().messages[0].content).toBe(buildSystemPrompt(settings));
  });

  it("uses the fake model only with LLM_MOCK=1", async () => {
    vi.stubEnv("LLM_MOCK", "1");
    const response = await post({ text: "Встреча без задач" });

    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
