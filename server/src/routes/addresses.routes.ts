import { Router, Response } from 'express';
import { db } from '../config/db.js';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const router = Router();

// Protect addresses routes
router.use(requireAuth);

// Get saved addresses
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerId = req.user?.customer_id;
    const addresses = await db.getAddresses(customerId);
    return res.json({
      success: true,
      count: addresses.length,
      addresses,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch addresses', message: err.message });
  }
});

// Add new address
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerId = req.user?.customer_id;
    if (!customerId) {
      return res.status(400).json({ error: 'Customer profile required to manage addresses' });
    }

    const { label, house_no, street_area, city, state, pincode, is_default } = req.body;

    if (!house_no || !street_area || !city || !pincode) {
      return res.status(400).json({ error: 'Please provide all required address fields' });
    }

    const newAddress = await db.addAddress(customerId, {
      label: label || 'Home',
      house_no,
      street_area,
      city: city || 'Mumbai',
      state: state || 'Maharashtra',
      pincode,
      is_default: Boolean(is_default),
    });

    return res.status(201).json({
      success: true,
      message: 'Address saved successfully',
      address: newAddress,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to save address', message: err.message });
  }
});

// Update address
router.put('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerId = req.user?.customer_id;
    if (!customerId) {
      return res.status(400).json({ error: 'Customer profile required to manage addresses' });
    }

    const id = String(req.params.id);
    const updated = await db.updateAddress(id, customerId, req.body);

    if (!updated) {
      return res.status(404).json({ error: 'Address not found' });
    }

    return res.json({
      success: true,
      message: 'Address updated successfully',
      address: updated,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update address', message: err.message });
  }
});

// Delete address
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerId = req.user?.customer_id;
    if (!customerId) {
      return res.status(400).json({ error: 'Customer profile required to manage addresses' });
    }

    const id = String(req.params.id);
    const deleted = await db.deleteAddress(id, customerId);

    if (!deleted) {
      return res.status(404).json({ error: 'Address not found' });
    }

    return res.json({
      success: true,
      message: 'Address deleted successfully',
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete address', message: err.message });
  }
});

export default router;
