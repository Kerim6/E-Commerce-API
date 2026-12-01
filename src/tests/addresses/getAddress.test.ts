import app from '../../server.ts'
import request from 'supertest'
import { createTestAddress } from '../factories/addressFactory.ts'
import { createTestUser } from '../helpers/authHelpers.ts'

describe('GET /api/v1/addresses', () => {
  it('should allow an authenticated user to get their addresses', async () => {
    const user = await createTestUser()
    const firstAddress = await createTestAddress(user.token)
    const secondAddress = await createTestAddress(user.token, {
      city: 'New York',
      street: '456 Tech Ave',
      postalCode: '10001',
    })

    const response = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)

    expect(response.status).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    expect(response.body).toHaveLength(2)
    expect(response.body.map((address: { id: string }) => address.id)).toEqual([
      secondAddress.address.id,
      firstAddress.address.id,
    ])
    expect(response.body.every((address: { userId: string }) => address.userId === user.user.id)).toBe(true)
  })

  it('should allow an authenticated admin to get their addresses', async () => {
    const admin = await createTestUser({ role: 'admin' })
    const address = await createTestAddress(admin.token)

    const response = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${admin.token}`)

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body[0].id).toBe(address.address.id)
    expect(response.body[0].userId).toBe(admin.user.id)
  })

  it('should only return addresses belonging to the authenticated user', async () => {
    const user = await createTestUser()
    const otherUser = await createTestUser()
    const ownAddress = await createTestAddress(user.token)
    await createTestAddress(otherUser.token)

    const response = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body[0].id).toBe(ownAddress.address.id)
    expect(response.body[0].userId).toBe(user.user.id)
  })

  it('should return an empty array when the user has no addresses', async () => {
    const user = await createTestUser()

    const response = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', `Bearer ${user.token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual([])
  })

  it('should reject an unauthenticated request', async () => {
    const response = await request(app).get('/api/v1/addresses')

    expect(response.status).toBe(401)
  })

  it('should reject an invalid token', async () => {
    const response = await request(app)
      .get('/api/v1/addresses')
      .set('Authorization', 'Bearer invalid-token')

    expect(response.status).toBe(401)
  })
})
