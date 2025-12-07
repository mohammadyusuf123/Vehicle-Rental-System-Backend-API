// routes/booking.routes.ts
import express from 'express';
import authMiddleware from '../../middleware/auth';
import bookingController from './booking.controller';


const router = express.Router();

//  Create booking 
router.post('/bookings', authMiddleware('customer', 'admin'), bookingController.createBooking);

// Get bookings (Role-based)

router.get('/bookings',authMiddleware('customer', 'admin'), bookingController.getAllBookings);

// Update booking
router.put('/bookings/:bookingId', authMiddleware('customer', 'admin'), bookingController.updateBookingController);

const bookingRoutes = router;
export default bookingRoutes;