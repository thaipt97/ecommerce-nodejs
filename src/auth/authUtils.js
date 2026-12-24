'use strict'

const JWT = require('jsonwebtoken')

const createTokenPair = async (payload, publicKey, privateKey) => {
    try {
        // accessToken
        const accessToken = await JWT.sign(payload, privateKey, {
            algorithm: 'RS256',
            expiresIn: '2 days'
        })
        // refreshToken
        const refreshToken = await JWT.sign(payload, privateKey, {
            algorithm: 'RS256',
            expiresIn: '7 days'
        })

        // verify publicKey

        JWT.verify(accessToken, publicKey, (err, decode) => {
            if (err) {
                console.error('error verify', error)
            } else {
                console.log('decode verify', decode)
            }
        })
        return { accessToken, refreshToken }
    } catch (error) {
        throw error
    }
}

module.exports = {
    createTokenPair
}