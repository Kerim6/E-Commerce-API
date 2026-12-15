import type {
  DatabaseLike,
  NewAddress,
  NewOrderAddress,
} from './addressTypes.ts'
import { db } from '../../db/connection.ts'
import { addresses } from '../../db/schema/addresses.ts'
import { eq, desc } from 'drizzle-orm'
import { orderAddresses } from '../../db/schema/orderAddresses.ts'
import { users } from '../../db/schema/users.ts'

export const lockUser = async (userId: string, database: DatabaseLike = db) => {
  await database
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .for('update')
}

export const findAddressesByUserId = async (
  userId: string,
  database: DatabaseLike = db,
) => {
  return await database.query.addresses.findMany({
    where: eq(addresses.userId, userId),
    orderBy: [desc(addresses.createdAt)],
  })
}

export const createAddress = async (
  newAddress: NewAddress,
  database: DatabaseLike = db,
) => {
  const [createdAddress] = await database
    .insert(addresses)
    .values(newAddress)
    .returning()
  return createdAddress
}

export const createOrderAddress = async (
  orderAddress: NewOrderAddress,
  database: DatabaseLike = db,
) => {
  const [createdOrderAddress] = await database
    .insert(orderAddresses)
    .values(orderAddress)
    .returning()
  return createdOrderAddress
}
