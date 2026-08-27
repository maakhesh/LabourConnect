import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Get saved addresses
router.get('/', (_req: Request, res: Response) => {
  const addresses = db.getAddresses();
  return res.json({
    success: true,
    count: addresses.length,
    addresses,
  });
});

// Add new address
router.post('/', (req: Request, res: Response) => {
  const { label, house_no, street_area, city, state, pincode, is_default } = req.body;

  if (!house_no || !street_area || !city || !pincode) {
    return res.status(400).json({ error: 'Please provide all required address fields' });
  }

  const newAddress = db.addAddress({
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
});

// Update address
router.put('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const updated = db.updateAddress(id, req.body);

  if (!updated) {
    return res.status(404).json({ error: 'Address not found' });
  }

  return res.json({
    success: true,
    message: 'Address updated successfully',
    address: updated,
  });
});

// Delete address
router.delete('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const deleted = db.deleteAddress(id);

  if (!deleted) {
    return res.status(404).json({ error: 'Address not found' });
  }

  return res.json({
    success: true,
    message: 'Address deleted successfully',
  });
});

export default router;
