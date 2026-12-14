import type { AuthenticatedRequest } from '../../middleware/auth.ts'
import type { Response } from 'express'
import { createAddressService, findAddressesService } from './addressService.ts'
import { UnauthorizedError } from '../../errors/UnauthorizedError.ts'

export const createAddressController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const userId = req.user?.id
  if (!userId) {
    throw new UnauthorizedError("You haven't signed in")
  }
  const createdAddress = await createAddressService(userId, req.body)

  return res.status(201).json(createdAddress)
}

export const findAddressesController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const userId = req.user?.id
  if (!userId) {
    throw new UnauthorizedError("You havenj't signed in")
  }
  const addresses = await findAddressesService(userId)

  return res.status(200).json(addresses)
}
