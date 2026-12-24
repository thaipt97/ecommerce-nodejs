'use strict'

const shopModel = require('../models/shop.model')
const bcrypt = require('bcrypt')
const crypto = require('crypto')
const KeyTokenService = require('./keyToken.service')
const { createTokenPair } = require('../auth/authUtils')
const { getInfoData } = require('../utils')

const RoleShop = {
    SHOP: 'SHOP',
    WRITER: 'WRITER',
    EDITOR: 'EDITOR',
    ADMIN: 'ADMIN',
}

class AccessService {
    static signUp = async ({ name, email, password }) => {
        try {
            // step 1: check email exist
            const holderShop = await shopModel.findOne({ email: email }).lean()
            if (holderShop) {
                return {
                    code: 409,
                    message: 'Email already exists'
                }
            }
            // step 2: hash password
            const passwordHash = await bcrypt.hash(password, 10)
            const newShop = await shopModel.create({ name, email, password: passwordHash, roles: [RoleShop.SHOP] })

            if (newShop) {
                // created privateKey, publicKey
                const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
                    modulusLength: 4096,
                    publicKeyEncoding: {
                        type: 'pkcs1', // pkcs8
                        format: 'pem'
                    },
                    privateKeyEncoding: {
                        type: 'pkcs1',
                        format: 'pem'
                    },
                })

                console.log({ privateKey, publicKey }) // save collection KeyStore

                let publicKeyString
                try {
                    publicKeyString = await KeyTokenService.createKeyToken({
                        userId: newShop._id,
                        publicKey
                    })
                } catch (error) {
                    // don't leave a shop without a key
                    await shopModel.deleteOne({ _id: newShop._id })
                    throw error
                }

                if (!publicKeyString) {
                    return {
                        code: 400,
                        message: 'publicKeyString error'
                    }
                }

                // create token pair
                const tokens = await createTokenPair({ userId: newShop._id, email }, publicKeyString, privateKey)
                console.log('Create success token', tokens)

                return {
                    code: 201,
                    metadata: {
                        shop: getInfoData({ fields: ['_id', 'name', 'email'], object: newShop }),
                        tokens
                    }
                }
            }
            return {
                code: 201,
                metadata: null
            }
        } catch (error) {
            return {
                code: 500,
                message: error.message,
                status: 'error'
            }
        }
    }
}

module.exports = AccessService