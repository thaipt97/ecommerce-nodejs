

const path = require("path");

const env = process.env.NODE_ENV || "dev";
require("dotenv").config({path: path.resolve(process.cwd(), `.env.${env}`)});

const app = require("./src/app");

const PORT = process.env.PORT || 3000

const server = app.listen(PORT, () => {
    console.log(`WSV eCommerce start with ${PORT} (${env})`)
})

// process.on('SIGINT', () => {
//     server.close(() => console.log(`Exit Server Express`))
//     // app.notify.
// })