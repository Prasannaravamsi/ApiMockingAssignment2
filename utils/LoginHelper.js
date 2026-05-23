const { Page, expect } = require("@playwright/test")

async function login(page, email, password) {
    await page.goto("/login")
    await page.locator("#email").fill(email)
    await page.locator("#password").fill(password)
    await page.locator("#login-btn").click()
    await expect(page.locator("#nav-bookings")).toBeVisible()
}

module.exports={login}