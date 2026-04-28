import express from 'express';
import { searchProviders, getProviderProfile, getCategories } from '../controllers/providerController.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/', searchProviders);
router.get('/:id', getProviderProfile);

export default router;
