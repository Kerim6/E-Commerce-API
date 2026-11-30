import {
  createAddress,
  findAddressesByUserId,
  lockUser,
} from './addressRepository.ts'
import type { CreateAddressInput } from './addressTypes.ts'
import { db } from '../../db/connection.ts'
import { NotFoundError } from '../../errors/NotFoundError.ts'

export const createAddressService = async (
  userId: string,
  addressData: CreateAddressInput,
) => {
  const addressTransaction = await db.transaction(async (tx) => {
    await lockUser(userId, tx)

    const existingAddresses = await findAddressesByUserId(userId, tx)

    if (existingAddresses.length === 0) {
      const createdDefaultAddress = await createAddress(
        { ...addressData, userId, isDefault: true },
        tx,
      )
      return createdDefaultAddress
    }
    const createdSecondAddress = await createAddress(
      { ...addressData, userId, isDefault: false },
      tx,
    )
    return createdSecondAddress
  })
  return addressTransaction
}

export const findAddressesService = async (userId: string) => {
  return await findAddressesByUserId(userId)
}
