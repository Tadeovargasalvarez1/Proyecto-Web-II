import { Router } from 'express';
import { getMe, updateMe } from './users.controller.js';
import { updateProfileSchema } from './users.validator.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();

router.get('/me', requireAuth, getMe);
router.put('/me', requireAuth, validate({ body: updateProfileSchema }), updateMe);

export default router;
