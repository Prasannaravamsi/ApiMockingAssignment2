const { Page } = require("@playwright/test")

async function patchBookingsList(page, mutateBooking) {
    await page.route("**/api/bookings?page=1&limit=10", async (route) => {
        const response = await page.request.fetch(route.request())
        const jsonResp= await response.json();
        jsonResp.data[0]=mutateBooking
        //const body = JSON.stringify(jsonResp,{pagination: { total: 2, page: 1, limit: 10, totalPages: 1 }})
        const body = JSON.stringify(jsonResp)
        route.fulfill({
           response,body
        })
    })
}
module.exports = { patchBookingsList }