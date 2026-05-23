const { test, expect } = require("@playwright/test")
const { login } = require("../utils/LoginHelper")
const { findBookingCardByRef } = require("../utils/FindBookingCardByRefHelper")
const { parseCurrency } = require("../utils/ParseCurrencyHelper")
const { patchBookingDetail } = require("../utils/PatchBookingDetailHelper")
const { patchBookingsList } = require("../utils/PatchBookingsListHelper")
let mutateBooking = {
    id: 40809,
    eventId: 2,
    userId: 9249,
    customerName: 'var',
    customerEmail: 'var@gmail.com',
    customerPhone: '9984456758',
    quantity: 2,
    totalPrice: '5000',
    status: 'confirmed',
    bookingRef: 'M-DVIT12',
    createdAt: '2026-05-23T07:40:23.111Z',
    updatedAt: '2026-05-23T07:40:23.111Z',
    event: {
        id: 2,
        title: 'Dvithi Show',
        description: 'An unforgettable evening of live music performed by A-list playback singers under the open Mumbai sky. Featuring chart-toppers from the last three decades with a stunning light show and pyrotechnics.',
        category: 'Concert',
        venue: 'Dome, NSCI SVP Stadium, Worli',
        city: 'Los Angeles',
        eventDate: '2026-07-11T19:00:00.000Z',
        price: '2500',
        totalSeats: 3000,
        availableSeats: 2568,
        imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800',
        isStatic: true,
        userId: null,
        createdAt: '2026-02-22T23:03:37.669Z',
        updatedAt: '2026-05-21T10:40:06.302Z'
    }
}

test("Patch one live bookings list response and validate the list UI", async ({ page }) => {
    await patchBookingsList(page, mutateBooking)
    await login(page, "prasannarao.leo@gmail.com", "Dvithi@123456")
    await page.goto("/bookings")
    await page.waitForResponse("**/api/bookings?page=1&limit=10")
    await expect(page.locator("#nav-bookings")).toBeVisible()
    const patchedCard = await findBookingCardByRef(page, mutateBooking.bookingRef)
    await expect(patchedCard).toBeVisible()
    await expect(patchedCard.locator("h3.font-semibold")).toHaveText(mutateBooking.event.title)
    await expect(patchedCard.locator("span:has-text('ticket')")).toContainText(mutateBooking.quantity.toString())
    const price = await patchedCard.locator("p.text-xl").textContent()
    await expect(parseCurrency(price.replace(",", ""))).toBe(parseInt(mutateBooking.totalPrice))
    const patchedCardTwo = await page.locator("#booking-card").filter({ hasNotText: mutateBooking.bookingRef }).first()
    //const patchedCardTwo = findBookingCardByRef(page, "W-GA4V94")
    await expect(patchedCardTwo.locator("h3.font-semibold")).not.toHaveText(mutateBooking.event.title)
    await patchedCard.locator("button:has-text('View Details')").click()
    const bookingURL = "https://eventhub.rahulshettyacademy.com/bookings/"
    await page.waitForURL(bookingURL + mutateBooking.id)
    console.log(page.url())
    console.log(page.url().split("/"))
    await expect(await page.url().split("/")[4].trim()).toContain(mutateBooking.id.toString())
})


test("Patch the matching detail response and reconcile both pages", async ({ page }) => {
    await patchBookingsList(page, mutateBooking)
    await patchBookingDetail(page, mutateBooking)
    await login(page, "prasannarao.leo@gmail.com", "Dvithi@123456")
    await page.goto("/bookings")
    await page.waitForResponse("**/api/bookings?page=1&limit=10")
    const patchedCard = await findBookingCardByRef(page, mutateBooking.bookingRef)
    await patchedCard.locator("button:has-text('View Details')").click()
    await page.waitForResponse("**/api/bookings/*")
    await expect(page.locator("nav.flex span.font-mono")).toHaveText(mutateBooking.bookingRef)
    await expect(page.locator("h1.font-bold")).toHaveText(mutateBooking.event.title)
    const ticketPrice=await page.locator("div.flex").filter({ hasText: "Total Paid" }).locator("span.font-bold").textContent()
    await expect(parseInt(await page.locator("div.flex").filter({ hasText: "Tickets" }).locator("span.font-medium").textContent())).toBe(mutateBooking.quantity)
    await expect(parseCurrency(ticketPrice.replace(",", ""))).toBe(parseInt(mutateBooking.totalPrice))
    await expect(await page.locator("div.flex").filter({ hasText: "Email" }).locator("span.font-medium").textContent()).toBe(mutateBooking.customerEmail)
    await page.goBack()
    const patchedCardRef = await findBookingCardByRef(page, mutateBooking.bookingRef)
    await expect(patchedCardRef.locator("span.booking-ref")).toHaveText(mutateBooking.bookingRef)
    const price=await patchedCardRef.locator("p.text-xl").textContent()
    await expect(parseCurrency(price.replace(",",""))).toBe(parseInt(mutateBooking.totalPrice))


})

