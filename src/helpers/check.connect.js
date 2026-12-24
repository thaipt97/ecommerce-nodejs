'use strict'

const mongoose = require('mongoose')
const os = require('os')
const process = require('process')
const _SENCONDS = 500000

// count connect
const countConnect = () => {
    const numConnections = mongoose.connections.length
    console.log(`Number of active connections: ${numConnections}`)
}

// check over load
const checkOverload = () => {
    setInterval(() => {
        const numConnections = mongoose.connections.length
        const numCores = os.cpus().length
        const memoryUsage = process.memoryUsage().rss
        // Example maximum number of connections based on number of cores
        const maxConnections = numCores * 5 // Adjust this multiplier as needed

        console.log(`Memory Usage: ${memoryUsage / (1024 * 1024)} MB`)
        console.log(`Actived connections: ${numConnections}`)
        if(numConnections > maxConnections ) {
            console.log(`Connenctions overload dectected!`)
            //notify.send(`Connenctions overload dectected!`)
        }


    }, _SENCONDS) // Monitor every 5 seconds
}

module.exports = { countConnect, checkOverload }