import { expect, test, type Page } from "@playwright/test";

const field = (page: Page) => page.getByRole("textbox", { name: "Текст встречи" });
const submit = (page: Page) => page.getByRole("button", { name: "Сделать выжимку" });
const result = (page: Page) => page.getByRole("region", { name: "Результат" });
const tasks = (page: Page) => result(page).getByRole("list", { name: "Задачи" }).getByRole("listitem");
const example = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const openSettings = (page: Page) => page.getByRole("button", { name: "Настройки" }).click();
const option = (page: Page, name: RegExp) => page.getByRole("radio", { name });

function countApiRequests(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) requests.push(request.url());
  });
  return requests;
}

test.beforeEach(async ({ page }) => {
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
  await example(page, "Релиз в пятницу").click();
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
  await example(page, "Запуск со сроками").click();
  await submit(page).click();

  await expect(tasks(page)).toHaveCount(3);
  await expect(tasks(page).nth(0)).toContainText("Срок: к понедельнику");
  await expect(tasks(page).nth(1)).toContainText("Срок: сегодня");
  await expect(tasks(page).nth(2)).not.toContainText("Срок");
});

test("says when no tasks were discussed, after Ctrl+Enter", async ({ page }) => {
  await example(page, "Созвон без задач").click();
  await field(page).press("Control+Enter");

  await expect(result(page).getByText("На встрече задачи не обсуждались")).toBeVisible();
  await expect(tasks(page)).toHaveCount(0);
});

test("copies the result as text and as Markdown, then starts over", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await example(page, "Релиз в пятницу").click();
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
  await example(page, "Релиз в пятницу").click();

  await submit(page).click();

  await expect(result(page).getByTestId("summary-points").getByRole("listitem")).toHaveCount(3);
});

test("falls back to the defaults when the stored settings are broken", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("summatim:settings", "{oops"));
  await page.reload();

  await openSettings(page);

  await expect(option(page, /Кратко/)).toBeChecked();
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
