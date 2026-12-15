import app from '../../server.ts'
import { createTestAddress } from '../factories/addressFactory.ts'
import { createTestUser } from '../helpers/authHelpers.ts'
import request from 'supertest'

describe('POST /api/v1/addresses', () => {
  it('should allow a user to create an address', async () => {
    const user = await createTestUser()
    const address = await createTestAddress(user.token)

    expect(address.response.status).toBe(201)
    expect(address.address.country).toBe(address.input.country)
    expect(address.address.city).toBe(address.input.city)
    expect(address.address.street).toBe(address.input.street)
    expect(address.address.postalCode).toBe(address.input.postalCode)
    expect(address.address.userId).toBe(user.user.id)
    expect(address.address).toHaveProperty('id')
    expect(address.address).toHaveProperty('createdAt')
    expect(address.address).toHaveProperty('updatedAt')
  })

  it('should allow an admin to create an address', async () => {
    const admin = await createTestUser({ role: 'admin' })
    const address = await createTestAddress(admin.token)

    expect(address.response.status).toBe(201)
    expect(address.address.userId).toBe(admin.user.id)
  })

  it('should mark the first address as the default', async () => {
    const user = await createTestUser()
    const address = await createTestAddress(user.token)

    expect(address.response.status).toBe(201)
    expect(address.address.isDefault).toBe(true)
  })

  it('should not mark a later address as the default', async () => {
    const user = await createTestUser()
    const firstAddress = await createTestAddress(user.token)
    const secondAddress = await createTestAddress(user.token, {
      city: 'New York',
      street: '456 Tech Ave',
      postalCode: '10001',
    })

    expect(firstAddress.response.status).toBe(201)
    expect(firstAddress.address.isDefault).toBe(true)
    expect(secondAddress.response.status).toBe(201)
    expect(secondAddress.address.isDefault).toBe(false)
  })

  it('should ignore a client attempt to force the default flag', async () => {
    const user = await createTestUser()
    await createTestAddress(user.token)

    const response = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        country: 'United States',
        city: 'New York',
        street: '456 Tech Ave',
        postalCode: '10001',
        isDefault: true,
        userId: '123e4567-e89b-12d3-a456-426614174000',
      })

    expect(response.status).toBe(201)
    expect(response.body.isDefault).toBe(false)
    expect(response.body.userId).toBe(user.user.id)
  })

  it("should keep each user's default address separate", async () => {
    const user = await createTestUser()
    const user2 = await createTestUser()
    const address = await createTestAddress(user.token)
    const address2 = await createTestAddress(user2.token)

    expect(address.response.status).toBe(201)
    expect(address2.response.status).toBe(201)
    expect(address.address.isDefault).toBe(true)
    expect(address2.address.isDefault).toBe(true)
    expect(address.address.userId).not.toBe(address2.address.userId)
  })

  it('should trim surrounding whitespace', async () => {
    const user = await createTestUser()
    const address = await createTestAddress(user.token, {
      country: '  United States  ',
      city: '  San Francisco  ',
      street: '  123 Main St  ',
      postalCode: '  94105  ',
    })

    expect(address.response.status).toBe(201)
    expect(address.address.country).toBe('United States')
    expect(address.address.city).toBe('San Francisco')
    expect(address.address.street).toBe('123 Main St')
    expect(address.address.postalCode).toBe('94105')
  })

  it('should reject an unauthenticated request', async () => {
    const response = await request(app).post('/api/v1/addresses').send({
      country: 'United States',
      city: 'San Francisco',
      street: '123 Main St',
      postalCode: '94105',
    })

    expect(response.status).toBe(401)
  })

  it('should reject an invalid token', async () => {
    const response = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', 'Bearer invalid-token')
      .send({
        country: 'United States',
        city: 'San Francisco',
        street: '123 Main St',
        postalCode: '94105',
      })

    expect(response.status).toBe(401)
  })

  it('should reject a missing request body', async () => {
    const user = await createTestUser()
    const response = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)
      .send({})

    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Request body validation failed')
  })

  it('should reject empty fields', async () => {
    const user = await createTestUser()
    const address = await createTestAddress(user.token, {
      country: '   ',
      city: '',
      street: '',
      postalCode: '',
    })

    expect(address.response.status).toBe(400)
    expect(address.response.body.message).toBe('Request body validation failed')
  })

  it('should reject fields that exceed the maximum length', async () => {
    const user = await createTestUser()
    const address = await createTestAddress(user.token, {
      country: 'a'.repeat(51),
      city: 'b'.repeat(51),
      street: 'c'.repeat(101),
      postalCode: 'd'.repeat(51),
    })

    expect(address.response.status).toBe(400)
    expect(address.response.body.message).toBe('Request body validation failed')
  })

  it('should reject non-string fields', async () => {
    const user = await createTestUser()
    const response = await request(app)
      .post('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        country: 1,
        city: true,
        street: null,
        postalCode: 94105,
      })

    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Request body validation failed')
  })
})
