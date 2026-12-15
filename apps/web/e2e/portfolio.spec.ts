import { expect, test } from "@playwright/test";

test("portfolio core routes render cleanly without overflow or runtime errors", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Building Software");

  // Check horizontal overflow
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 2
  );
  expect(hasOverflow).toBe(false);

  await page.screenshot({
    path: `e2e/screenshots/${testInfo.project.name}-home.png`,
    fullPage: false,
  });

  // Navigate to Projects & Case Study
  await page.goto("/projects", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Projects");
  await page.goto("/projects/government-enterprise-software-development", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Government Enterprise Software");

  // Skills Universe (2D fallback works everywhere)
  await page.goto("/skills", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Verified Technology Stack");

  // Terminal simulated command
  await page.goto("/terminal", { waitUntil: "networkidle" });
  const input = page.getByLabel("Terminal command input");
  await input.fill("whoami");
  await input.press("Enter");
  await expect(page.locator("body")).toContainText("simulated-sandbox");

  // Ask Pranjal AI floating chatbot widget
  const chatBtn = page.getByRole("button", { name: "Toggle Ask Pranjal AI Chatbot" });
  await chatBtn.click();
  await page.getByPlaceholder("Ask about Pranjal...").fill("Tell me about his RAG and MCP projects");
  await page.getByRole("button", { name: "Send chat message" }).click();
  await expect(page.locator("body")).toContainText("MCP", { timeout: 10000 });

  // Ask Pranjal AI & Recruiter
  await page.goto("/ai", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Ask Pranjal");

  await page.goto("/recruiter", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Job Description Alignment");

  if (!isMobile) {
    await page.screenshot({
      path: `e2e/screenshots/${testInfo.project.name}-recruiter.png`,
      fullPage: false,
    });
  }

  expect(errors).toEqual([]);
});
