// controllers/booking.controller.ts
import { Request, Response } from 'express';
import bookingServices from './booking.services';

// POST /api/v1/bookings - Create booking
const createBooking = async (req: Request, res: Response) => {
    try {
        const { customer_id, vehicle_id, rent_start_date, rent_end_date } = req.body;

        // Validation
        if (!customer_id || !vehicle_id || !rent_start_date || !rent_end_date) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: customer_id, vehicle_id, rent_start_date, rent_end_date'
            });
        }

        // Validate dates
        const startDate = new Date(rent_start_date);
        const endDate = new Date(rent_end_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format. Use YYYY-MM-DD'
            });
        }

        if (startDate < today) {
            return res.status(400).json({
                success: false,
                message: 'Start date cannot be in the past'
            });
        }

        if (endDate <= startDate) {
            return res.status(400).json({
                success: false,
                message: 'End date must be after start date'
            });
        }

        // Check if customer is booking for themselves (if not admin)
        // if (req.user?.role === 'customer' && req.user.id !== customer_id) {
        //     return res.status(403).json({
        //         success: false,
        //         message: 'Customers can only create bookings for themselves'
        //     });
        // }

        const booking = await bookingServices.addBooking({
            customer_id,
            vehicle_id,
            rent_start_date,
            rent_end_date
        });

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: booking
        });

    } catch (error: any) {
        console.error('Create booking error:', error);

        if (error.message === 'Vehicle not found' || error.message === 'Customer not found') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'Vehicle is not available' || 
            error.message === 'Vehicle is already booked for the selected dates') {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'End date must be after start date') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

// GET /api/v1/bookings - Get all bookings (role-based)
const getAllBookings = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const userRole = req.user?.role;
        if (!userId || !userRole) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const bookings = await bookingServices.getBookings(userId, userRole);

        return res.status(200).json({
            success: true,
            message: userRole === 'admin' 
                ? 'All bookings retrieved successfully' 
                : 'Your bookings retrieved successfully',
            data: bookings
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

// PUT /api/v1/bookings/:bookingId - Update booking (cancel or return)
const updateBookingController = async (req: Request, res: Response) => {
    try {
        const bookingId = req.params.id;
        const { action } = req.body; // 'cancel' or 'return'
        const userId = req.user?.userId;
        const userRole = req.user?.role;
         console.log({
            bookingId,
            action,
            userId,
            userRole
         })
        if (!userId || !userRole) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        if (!action || !['cancel', 'return'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid action. Must be "cancel" or "return"'
            });
        }

        // Customers can only cancel
        if (userRole === 'customer' && action !== 'cancel') {
            return res.status(403).json({
                success: false,
                message: 'Customers can only cancel bookings'
            });
        }

        // Admin can only return
        if (userRole === 'admin' && action !== 'return') {
            return res.status(403).json({
                success: false,
                message: 'Admins can mark bookings as returned'
            });
        }

        const result = await bookingServices.updateBooking(
            bookingId, 
            userId, 
            userRole, 
            action as 'cancel' | 'return'
        );

        return res.status(200).json(result);

    } catch (error: any) {
        console.error('Update booking error:', error);

        if (error.message === 'Booking not found') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'Unauthorized to cancel this booking' ||
            error.message === 'Only customers can cancel bookings' ||
            error.message === 'Only admin can mark bookings as returned') {
            return res.status(403).json({
                success: false,
                message: error.message
            });
        }

        if (error.message.includes('Cannot') || 
            error.message.includes('already') ||
            error.message.includes('before')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

const bookingController= {
    createBooking,
    getAllBookings,
    updateBookingController,
};

export default bookingController