const { Page } = require("@playwright/test")
async function patchBookingDetail(page, getPatchedState) {
    await page.route("**api/bookings/*", async (route) => {
        const url = await route.request().url()
        const id = parseInt(url.split("/")[5].trim())
        console.log(id)
        const reponse = await page.request.fetch(route.request())
        const jsonResponse = await reponse.json()
        console.log(jsonResponse)
        if (id == getPatchedState.id) {
            jsonResponse.data.bookingRef = getPatchedState.bookingRef
            jsonResponse.data.quantity = getPatchedState.quantity
            jsonResponse.data.totalPrice = getPatchedState.totalPrice
            jsonResponse.data.event.title = getPatchedState.event.title
        }
        console.log(jsonResponse)
        const body=JSON.stringify(jsonResponse)
        route.fulfill({
            reponse,body
        })


    })
}

    module.exports = { patchBookingDetail }