import { expect, test, type Page } from "@playwright/test";

const field = (page: Page) => page.getByRole("textbox", { name: "Текст встречи" });
const submit = (page: Page) => page.getByRole("button", { name: "Сделать выжимку" });
const result = (page: Page) => page.getByRole("region", { name: "Результат" });
const tasks = (page: Page) => result(page).getByRole("list", { name: "Задачи" }).getByRole("listitem");
const openSettings = (page: Page) => page.getByRole("button", { name: "Настройки" }).click();
const option = (page: Page, name: RegExp) => page.getByRole("radio", { name });

const FRIDAY = "Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму.";
const LAUNCH = `Планёрка по запуску.
Марина напишет пресс-релиз к понедельнику.
Денис, проверь оплату сегодня — это блокер.
Олег обновит страницу тарифов, когда освободится: срок пока не обсуждали.`;
const NO_TASKS = "Короткий созвон без задач. Обсудили, что онбординг пока устраивает.";

function countApiRequests(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) requests.push(request.url());
  });
  return requests;
}

test.beforeEach(async ({ page }, testInfo) => {
  // The server limits requests per address, and the whole suite runs within one window.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `test-${testInfo.testId}-${testInfo.retry}` });
  await page.goto("/");
});

for (const [name, value] of [["empty", ""], ["blank", "   \n  "]]) {
  test(`explains ${name} input and sends no request`, async ({ page }) => {
    const requests = countApiRequests(page);
    await field(page).fill(value);

    await submit(page).click();

    await expect(page.getByText("Введите текст встречи")).toBeVisible();
    await expect(field(page)).toHaveAttribute("aria-invalid", "true");
    expect(requests).toEqual([]);
  });
}

test("shows both sections of the Friday example without deadlines", async ({ page }) => {
  await field(page).fill(FRIDAY);
  await submit(page).click();

  await expect(result(page).getByText("Читаю расшифровку…")).toBeVisible();
  await expect(result(page).getByRole("heading", { name: "Резюме" })).toBeVisible();
  await expect(result(page).getByRole("heading", { name: /^Задачи/ })).toBeVisible();
  await expect(tasks(page)).toHaveCount(2);
  await expect(tasks(page).nth(0)).toContainText("Аня");
  await expect(tasks(page).nth(1)).toContainText("Борис");
  for (const task of await tasks(page).all()) {
    await expect(task).not.toContainText("Срок");
    await expect(task).not.toContainText("пятниц");
  }
});

test("shows a deadline only for the tasks that have one", async ({ page }) => {
  await field(page).fill(LAUNCH);
  await submit(page).click();

  await expect(tasks(page)).toHaveCount(3);
  await expect(tasks(page).nth(0)).toContainText("Срок: к понедельнику");
  await expect(tasks(page).nth(1)).toContainText("Срок: сегодня");
  await expect(tasks(page).nth(2)).not.toContainText("Срок");
});

test("says when no tasks were discussed, after Ctrl+Enter", async ({ page }) => {
  await field(page).fill(NO_TASKS);
  await field(page).press("Control+Enter");

  await expect(result(page).getByText("На встрече задачи не обсуждались")).toBeVisible();
  await expect(tasks(page)).toHaveCount(0);
});

test("offers another meeting, and nothing to copy, for a text without one", async ({ page }) => {
  const text = "Привет, как дела? Поболтали ни о чём.";
  await field(page).fill(text);
  await submit(page).click();

  await expect(result(page).getByRole("heading", { name: "В тексте нет встречи" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Копировать/ })).toHaveCount(0);
  await expect(result(page).getByRole("heading", { name: /Задачи|Резюме/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Изменить текст" }).click();
  await expect(result(page).getByRole("heading")).toHaveCount(0);
  await expect(field(page)).toHaveValue(text);
  await expect(field(page)).toBeFocused();

  await submit(page).click();
  await page.getByRole("button", { name: "Вставить другую встречу" }).click();
  await expect(result(page).getByRole("heading")).toHaveCount(0);
  await expect(field(page)).toHaveValue("");
  await expect(field(page)).toBeFocused();
});

test("keeps the summary and the copy buttons for a meeting without tasks", async ({ page }) => {
  await field(page).fill(NO_TASKS);
  await submit(page).click();

  await expect(result(page).getByRole("heading", { name: "Резюме встречи" })).toBeVisible();
  await expect(result(page).getByText("На встрече задачи не обсуждались")).toBeVisible();
  await expect(page.getByRole("button", { name: /Копировать/ })).toHaveCount(2);
});

test("copies the result as text and as Markdown, then starts over", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await field(page).fill(FRIDAY);
  await submit(page).click();
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await page.getByRole("button", { name: "Копировать текст" }).click();
  await expect(page.getByRole("button", { name: "Скопировано" })).toBeVisible();
  expect(await clipboard()).toContain("- Аня: Подготовить макет");

  await page.getByRole("button", { name: "Копировать Markdown" }).click();
  await expect.poll(clipboard).toContain("- [ ] Подготовить макет — **Аня**");

  await page.getByRole("button", { name: "Новая встреча" }).click();
  await expect(field(page)).toHaveValue("");
  await expect(field(page)).toBeFocused();
  await expect(tasks(page)).toHaveCount(0);
});

test("shows an error, keeps the text and retries", async ({ page }) => {
  const requests = countApiRequests(page);
  await field(page).fill("Здесь будет ошибка.");
  await submit(page).click();
  const alert = result(page).getByRole("alert");
  await expect(alert).toContainText("Сервис языковой модели вернул ошибку");
  // The entrance starts transparent: the message must end up opaque, not only present.
  await expect(alert).toBeVisible();
  await expect(alert).toHaveCSS("opacity", "1");

  await page.getByRole("button", { name: "Повторить" }).click();

  await expect.poll(() => requests.length).toBe(2);
  await expect(alert).toContainText("Сервис языковой модели вернул ошибку");
  await expect(field(page)).toHaveValue("Здесь будет ошибка.");
});

test("toggles the theme and keeps it after a reload", async ({ page }) => {
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");

  await page.getByRole("radio", { name: "Тёмная тема" }).click();
  await expect(root).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
});

test("follows the system theme by default", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("keeps a setting after a reload, and reset returns the default", async ({ page }) => {
  await openSettings(page);
  await page.getByRole("dialog").getByText("По пунктам", { exact: true }).click();
  await page.getByLabel("Дополнительные пожелания").fill("Называй людей по фамилии");

  await page.reload();
  await openSettings(page);
  await expect(option(page, /По пунктам/)).toBeChecked();
  await expect(page.getByLabel("Дополнительные пожелания")).toHaveValue("Называй людей по фамилии");
  await page.getByText("Что уходит модели").click();
  await expect(page.getByLabel("Системный промпт")).toContainText("Называй людей по фамилии");

  await page.getByRole("button", { name: "Сбросить настройки" }).click();
  await expect(option(page, /Кратко/)).toBeChecked();
  await expect(page.getByLabel("Дополнительные пожелания")).toHaveValue("");
});

test("sends the chosen style to the server", async ({ page }) => {
  await openSettings(page);
  await page.getByRole("dialog").getByText("По пунктам", { exact: true }).click();
  await page.getByRole("button", { name: "Готово" }).click();
  await field(page).fill(FRIDAY);

  await submit(page).click();

  await expect(result(page).getByTestId("summary-points").getByRole("listitem")).toHaveCount(3);
});

test("labels an English result in English, on screen and in the copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openSettings(page);
  await page.getByRole("dialog").getByText("English", { exact: true }).click();
  await page.getByRole("button", { name: "Готово" }).click();
  await field(page).fill(LAUNCH);
  await submit(page).click();

  await expect(result(page).getByRole("heading", { name: "Meeting summary" })).toBeVisible();
  await expect(result(page).getByRole("heading", { name: /^Tasks/ })).toBeVisible();
  await expect(result(page).locator('[lang="en"]')).toContainText("Due: by Monday");
  await expect(result(page)).not.toContainText("Задачи");
  await expect(submit(page)).toBeVisible();

  await page.getByRole("button", { name: "Копировать Markdown" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("## Meeting summary");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`returns to the start screen after a result (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await field(page).fill(FRIDAY);
    await submit(page).click();

    await page.getByRole("button", { name: "Новая встреча" }).click();

    await expect(result(page).getByRole("heading")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
    await expect(field(page)).toHaveValue("");
    await expect(field(page)).toBeFocused();
  });
}

test("falls back to the defaults when the stored settings are broken", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("summatim:settings", "{oops"));
  await page.reload();

  await openSettings(page);

  await expect(option(page, /Кратко/)).toBeChecked();
});

test("moves the headline in on load, and not at all with reduced motion", async ({ page }) => {
  const headline = page.getByRole("heading", { level: 1 });
  await expect(headline).toHaveCSS("animation-name", "hero-in");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();

  await expect(headline).toHaveCSS("animation-name", "none");
  await expect(headline).toHaveCSS("transform", "none");
  await expect(headline).toHaveCSS("filter", "none");
  await expect(headline).toHaveCSS("opacity", "1");
});

test("fits a 360 px screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBe(0);

  await field(page).fill("ДлинноеСловоБезПробелов".repeat(20) + " Аня подготовит макет");
  await submit(page).click();
  await expect(tasks(page)).toHaveCount(2);
  expect(await overflow()).toBe(0);

  await openSettings(page);
  expect(await overflow()).toBe(0);
});
