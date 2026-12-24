'use strict'

const mongoose = require('mongoose')
const { db: { uri } } = require('../configs/config.mongodb')

if (!uri) {
    throw new Error(`MONGODB_URI is not configured for NODE_ENV=${process.env.NODE_ENV || 'dev'}`)
}

const { countConnect } = require('../helpers/check.connect')

class Database {
    constructor() {
        this.connect()
    }

    //connect
    connect(type = 'mongodb') {

        if (1 === 1) {
            mongoose.set('debug', true)
            mongoose.set('debug', { color: true })
        }

        mongoose.connect(uri, {
            maxPoolSize: 50
        })
            .then(() => {
                console.log('MongoDB connected new!', countConnect())

            })
            .catch(err => console.log('Error connecting to MongoDB:', err));
    }

    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database()
        }
        return Database.instance
    }
}

const instanceMongodb = Database.getInstance()
module.exports = instanceMongodb
