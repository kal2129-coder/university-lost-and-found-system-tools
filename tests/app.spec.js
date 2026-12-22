const { test, expect } = require("@playwright/test");

test("Homepage works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/index.html");
    await expect(page).toHaveTitle(/UniFind/i);
});

test("Registration page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/register.html");
    await expect(page).toHaveURL(/register\.html/);
});

test("Login page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/login.html");
    await expect(page).toHaveURL(/login\.html/);
});
test("Lost and Found page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await expect(page).toHaveURL(/lost-found\.html/);
});
test("Admin dashboard works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/admin.html");

    await expect(page).toHaveURL(/admin\.html/);
});
test("Lost and Found form is visible", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await expect(page.locator("#itemForm")).toBeVisible();
});
test("User can submit a lost item report", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Student ID Card");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("University Library");
    await page.locator("#description").fill("Lost my student ID card in the library.");

    await page.getByRole("button", { name: "Submit Report" }).click();

    await expect(page.locator("#itemsList")).toContainText("Student ID Card");
});
test("User can search for a reported item", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Student ID Card");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("University Library");
    await page.locator("#description").fill("Lost my student ID card.");

    await page.getByRole("button", { name: "Submit Report" }).click();

    await page.locator("#searchInput").fill("Student ID Card");

    await expect(page.locator("#itemsList")).toContainText("Student ID Card");
});
test("User can filter reports by type", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Laptop");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("Library");
    await page.locator("#description").fill("Lost laptop in the library.");

    await page.getByRole("button", { name: "Submit Report" }).click();

    await page.locator("#typeFilter").selectOption("Lost");

    await expect(page.locator("#itemsList")).toContainText("Laptop");
});
test("User can clear search filters", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#searchInput").fill("Laptop");
    await page.locator("#typeFilter").selectOption("Lost");
    await page.locator("#locationFilter").fill("Library");
    await page.locator("#statusFilter").selectOption("Pending");

    await page.locator("#clearFilters").click();

    await expect(page.locator("#searchInput")).toHaveValue("");
    await expect(page.locator("#typeFilter")).toHaveValue("All");
    await expect(page.locator("#locationFilter")).toHaveValue("");
    await expect(page.locator("#statusFilter")).toHaveValue("All");
});