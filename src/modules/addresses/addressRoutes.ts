import { Router } from 'express'
import { authenticate, authorize } from '../../middleware/auth.ts'
import { validateRequest } from '../../middleware/validation.ts'
import {
  createAddressController,
  findAddressesController,
} from './addressController.ts'
import { addressCreateSchema } from './addressValidator.ts'

const router = Router()

router.use(authenticate)

router.post(
  '/',
  authorize('admin', 'user'),
  validateRequest('body', addressCreateSchema),
  createAddressController,
)

router.get('/', authorize('admin', 'user'), findAddressesController)

export default router
