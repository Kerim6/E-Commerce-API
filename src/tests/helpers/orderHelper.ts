import app from '../../server.ts'
import request from 'supertest'
import { createTestCartItem } from '../factories/cartFactory.ts'
import { createTestUser } from './authHelpers.ts'

export const createTestOrder = async (token: string) => {
  const admin = await createTestUser({ role: 'admin' })

  await createTestCartItem(token, {}, admin.token)
  await createTestCartItem(token, {}, admin.token)

  const response = await request(app)
    .post('/api/v1/orders')
    .set('Authorization', `Bearer ${token}`)

  return {
    response,
  }
}
