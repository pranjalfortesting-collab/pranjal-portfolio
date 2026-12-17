import { expect, test } from "@playwright/test";

test("portfolio core routes render cleanly without overflow or runtime errors", async ({
  page,
  isMobile,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(page.url() + " " + err.message + " " + err.stack));

  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", {name:"Classic View"}).click();
  await expect(page.locator("h1")).toContainText("Pranjal");
  await expect(page.locator("h1")).toContainText("Shrivastava");
  await expect(page.locator("#ai-exploration")).toContainText("Applied AI");
  await expect(page.locator("body")).not.toContainText(/PyTorch|Stable Video Diffusion|model inference/i);
  await expect(page.locator(".oodles")).toContainText("medical chatbot");
  await expect(page.locator("#experience h3")).toHaveText(["Netlink", "Oodles"]);
  await page.getByRole("button", { name: "FastAPI", exact: true }).click();
  await expect(page.locator(".key-readout h3")).toHaveText("FastAPI");
  await page.getByRole("button", { name: "Say hello to Buddy" }).click();
  await page.getByRole("button", { name: "Next display" }).click();
  await expect(page.locator(".model-controls")).toContainText("Shell");
  await page.getByRole("button", { name: "Previous display" }).click();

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

test("workflow deck and contact stationery respond to input", async ({ page }, testInfo) => {
  await page.goto("/", {waitUntil: "networkidle"});
  await page.getByRole("button", {name:"Classic View"}).click();
  const workflow = page.locator("#workflow");
  await workflow.scrollIntoViewIfNeeded();
  const deck = workflow.locator(".workflow-deck");
  await deck.getByRole("button", {name:"Play", exact:true}).click();
  await expect(deck.locator("h3")).toHaveText("Analysis", {timeout:7500});
  await deck.getByRole("button", {name:"Pause"}).click();
  await expect(deck).toHaveAttribute("data-playing","false");
  await deck.getByRole("button", {name:"Next stage"}).click();
  await expect(deck.locator("h3")).toHaveText("Architecture");
  await deck.getByRole("button", {name:"Previous stage"}).click();
  await expect(deck.locator("h3")).toHaveText("Analysis");
  await deck.getByRole("button", {name:/Maintenance/}).click();
  await expect(deck.getByRole("button", {name:"Replay"})).toBeVisible();
  await deck.getByRole("button", {name:"Replay"}).click();
  await expect(deck.locator("h3")).toHaveText("Discovery");
  await deck.getByRole("button", {name:/Development/}).click();
  await expect(deck).toHaveAttribute("data-playing","false");
  await deck.screenshot({path:testInfo.outputPath("workflow.png")});

  await page.locator("#c-msg").fill("I would like to discuss an ERP software project with you.");
  await expect(page.locator(".mail-scene")).toHaveAttribute("data-status","idle");
  await expect(page.locator(".letter i").first()).toHaveAttribute("style", /100%/);
  await page.locator("#contact").screenshot({path:testInfo.outputPath("contact.png")});
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
});

test("the workspace, Buddy, project arcade and lab are interactive", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/", {waitUntil:"networkidle"});
  await page.getByRole("button", {name:"Classic View"}).click();
  const desk = page.locator("#desk");
  await desk.scrollIntoViewIfNeeded();
  await desk.getByRole("button",{name:"Switch desk lighting"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await desk.getByRole("button",{name:"Switch desk lighting"}).click();
  for(let n=0;n<3;n++) await desk.getByRole("button",{name:"Drink coffee"}).click();
  await expect(page.locator(".buddy-face")).toContainText("Turbo mode");
  await page.keyboard.type("buddy");
  await expect(page.locator(".buddy-face")).toContainText("Secret bot club");
  await desk.locator(".work-screen").click();
  await expect(page).toHaveURL(/#projects$/);
  const arcade = page.locator(".arcade");
  const project = arcade.getByRole("link",{name:"Open project"});
  const first = await project.getAttribute("href");
  await arcade.getByRole("button",{name:"Next project"}).click();
  await expect(project).not.toHaveAttribute("href",first!);
  await page.keyboard.press("ArrowLeft");
  await expect(project).toHaveAttribute("href", first!);
  await desk.locator(".lab-screen").click();
  await expect(page).toHaveURL(/#ai-exploration$/);
  const lab = page.locator(".lab-console");
  for(const title of ["RAG pipeline","Chatbot","API integration"]){
    await lab.getByRole("button",{name:title}).click();
    await lab.getByRole("button",{name:"Next step"}).click();
    await lab.getByRole("button",{name:"Next step"}).click();
    await lab.getByRole("button",{name:"Restart"}).click();
    await expect(lab.locator("small")).toContainText("01 of 03");
  }
  await desk.getByRole("link",{name:"Launch terminal"}).click();
  await expect(page).toHaveURL(/\/terminal$/);
  expect(errors).toEqual([]);
});

test("reduced motion preserves navigation, career text, and project list", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/",{waitUntil:"networkidle"});
  await page.getByRole("button", {name:"Classic View"}).click();
  await expect(page.locator(".milestone-frame")).toBeHidden();
  const jobs = page.locator(".career-shot h3");
  await expect(jobs.nth(0)).toContainText("Netlink");
  await expect(jobs.nth(1)).toContainText("Oodles");
  await page.locator(".archive summary").click();
  await expect(page.locator(".archive a").first()).toBeVisible();
  await page.locator(".arcade-controls button").last().click();
  await expect(page.locator(".arcade h3")).toContainText("React");
  await expect(page.locator(".buddy-toggle")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
});
