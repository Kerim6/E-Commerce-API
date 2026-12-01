import { z } from 'zod'

export const addressCreateSchema = z.object({
  country: z.string().trim().min(1).max(50),
  city: z.string().trim().min(1).max(50),
  street: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(50),
})
