import request from 'supertest'
import app from '../../server.ts'

type CreateAddressOptions = {
  country?: string
  city?: string
  street?: string
  postalCode?: string
}

export const buildAddress = (options: CreateAddressOptions = {}) => {
  return {
    country: options.country ?? 'United States',
    city: options.city ?? 'San Francisco',
    street: options.street ?? '123 Main St',
    postalCode: options.postalCode ?? '94105',
  }
}

export const createTestAddress = async (
  token: string,
  options: CreateAddressOptions = {},
) => {
  const input = buildAddress(options)

  const response = await request(app)
    .post('/api/v1/addresses')
    .set('Authorization', `Bearer ${token}`)
    .send(input)

  return {
    input,
    response,
    address: response.body,
  }
}
