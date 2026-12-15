import { db } from '../../db/connection.ts'
import type { addresses } from '../../db/schema/addresses.ts'
import type { orderAddresses } from '../../db/schema/orderAddresses.ts'

export type DatabaseLike =
  | typeof db
  | Parameters<Parameters<typeof db.transaction>[0]>[0]

export type NewAddress = typeof addresses.$inferInsert
export type NewOrderAddress = typeof orderAddresses.$inferInsert

export type CreateAddressInput = Pick<
  NewAddress,
  'country' | 'city' | 'street' | 'postalCode'
>
