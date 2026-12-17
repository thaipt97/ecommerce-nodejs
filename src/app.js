const express = require('express')
const helmet = require('helmet')
const compression = require('compression')

const morgan = require('morgan')
const app = express()

// init middlewares
app.use(morgan('dev'))
app.use(helmet())
app.use(compression())
// init db

// init routes
app.get('/', (req, res) => {
    const strCompress = 'Hello World'
    return res.status(200).json({
        message: 'Welcome to the WSV eCommerce API',
        metadata: strCompress.repeat(10000)
    })
})

// handle error

module.exports = app