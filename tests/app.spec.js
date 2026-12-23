
const { test, expect } = require("@playwright/test");

// 1. Homepage test
test("Homepage works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/index.html");

    await expect(page).toHaveTitle(/UniFind/i);
});

// 2. Registration page test
test("Registration page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/register.html");

    await expect(page).toHaveURL(/register\.html/);
});

// 3. Login page test
test("Login page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/login.html");

    await expect(page).toHaveURL(/login\.html/);
});

// 4. Lost and Found page test
test("Lost and Found page works", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await expect(page).toHaveURL(/lost-found\.html/);
});

// 5. Lost and Found form visibility test
test("Lost and Found form is visible", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await expect(page.locator("#itemForm")).toBeVisible();
});

// 6. Submit a lost item report
test("User can submit a lost item report", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Student ID Card");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("University Library");
    await page.locator("#description").fill(
        "Lost my student ID card in the library."
    );

    await page.getByRole("button", { name: "Submit Report" }).click();

    await expect(page.locator("#itemsList"))
        .toContainText("Student ID Card");
});

// 7. Search for a reported item
test("User can search for a reported item", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Student ID Card");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("University Library");
    await page.locator("#description").fill(
        "Lost my student ID card."
    );

    await page.getByRole("button", { name: "Submit Report" }).click();

    await page.locator("#searchInput").fill("Student ID Card");

    await expect(page.locator("#itemsList"))
        .toContainText("Student ID Card");
});

// 8. Filter reports by type
test("User can filter reports by type", async ({ page }) => {
    await page.goto("http://127.0.0.1:5501/lost-found.html");

    await page.locator("#itemName").fill("Laptop");
    await page.locator("#itemType").selectOption("Lost");
    await page.locator("#location").fill("Library");
    await page.locator("#description").fill(
        "Lost laptop in the library."
    );

    await page.getByRole("button", { name: "Submit Report" }).click();

    await page.locator("#typeFilter").selectOption("Lost");

    await expect(page.locator("#itemsList"))
        .toContainText("Laptop");
});

// 9. Clear search filters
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

// 10. Admin dashboard test
test("Admin dashboard works", async ({ page }) => {
    // Open login page first
    await page.goto("http://127.0.0.1:5501/login.html");

    // Create an authenticated test admin session
    await page.evaluate(() => {
        sessionStorage.setItem("unifind_role", "admin");

        sessionStorage.setItem(
            "unifind_admin",
            JSON.stringify({
                name: "Test Administrator",
                email: "testadmin@unifind.com"
            })
        );
    });

    // Open admin dashboard
    await page.goto("http://127.0.0.1:5501/admin.html");

    // Verify dashboard access
    await expect(page).toHaveURL(/admin\.html/);

    // Verify admin name
    await expect(page.locator("#adminName"))
        .toHaveText("Test Administrator");
});
