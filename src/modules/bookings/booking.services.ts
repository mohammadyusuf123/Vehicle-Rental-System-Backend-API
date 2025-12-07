import { pool } from "../../config/db";

interface CreateBookingRequest {
    customer_id: number;
    vehicle_id: number;
    rent_start_date: string;
    rent_end_date: string;
}

const addBooking = async ({
    customer_id,
    vehicle_id,
    rent_start_date,
    rent_end_date
}: CreateBookingRequest) => {
    
    try {
        await pool.query('BEGIN');

        // 1. Check if vehicle exists and get details
        const vehicleCheck = await pool.query(
            `SELECT id, vehicle_name, daily_rent_price, availability_status 
             FROM vehicles 
             WHERE id = $1`,
            [vehicle_id]
        );

        if (vehicleCheck.rows.length === 0) {
            throw new Error('Vehicle not found');
        }

        const vehicle = vehicleCheck.rows[0];

        // Check if vehicle is available
        if (vehicle.availability_status !== 'available') {
            throw new Error('Vehicle is not available');
        }

        // 2. Check if customer exists
        const customerCheck = await pool.query(
            `SELECT id FROM users WHERE id = $1`,
            [customer_id]
        );

        if (customerCheck.rows.length === 0) {
            throw new Error('Customer not found');
        }

        // 3. Validate dates
        const startDate = new Date(rent_start_date);
        const endDate = new Date(rent_end_date);
        
        if (endDate <= startDate) {
            throw new Error('End date must be after start date');
        }

        // 4. Check for overlapping bookings
        const overlapCheck = await pool.query(
            `SELECT id 
             FROM bookings 
             WHERE vehicle_id = $1 
             AND status = 'active'
             AND (
                 (rent_start_date <= $2 AND rent_end_date >= $2) OR
                 (rent_start_date <= $3 AND rent_end_date >= $3) OR
                 (rent_start_date >= $2 AND rent_end_date <= $3)
             )`,
            [vehicle_id, rent_start_date, rent_end_date]
        );

        if (overlapCheck.rows.length > 0) {
            throw new Error('Vehicle is already booked for the selected dates');
        }

        // 5. Calculate total price (daily rate × duration)
        const durationInMs = endDate.getTime() - startDate.getTime();
        const days = Math.ceil(durationInMs / (1000 * 60 * 60 * 24));
        const totalPrice = days * parseFloat(vehicle.daily_rent_price);

        // 6. Create booking
        const bookingResult = await pool.query(
            `INSERT INTO bookings 
             (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING *`,
            [customer_id, vehicle_id, rent_start_date, rent_end_date, totalPrice, 'active']
        );

        // 7. Update vehicle status to "booked"
        await pool.query(
            `UPDATE vehicles 
             SET availability_status = 'booked' 
             WHERE id = $1`,
            [vehicle_id]
        );

        await pool.query('COMMIT');

        // 8. Return formatted response
        const booking = bookingResult.rows[0];
        return {
            id: booking.id,
            customer_id: booking.customer_id,
            vehicle_id: booking.vehicle_id,
            rent_start_date: booking.rent_start_date,
            rent_end_date: booking.rent_end_date,
            total_price: parseFloat(booking.total_price),
            status: booking.status,
            vehicle: {
                vehicle_name: vehicle.vehicle_name,
                daily_rent_price: parseFloat(vehicle.daily_rent_price)
            }
        };

    } catch (error) {
        await pool.query('ROLLBACK');
        throw error;
    } 
};

// Get all bookings (admin) or customer bookings (customer)
const getBookings = async (userId: number, userRole: string) => {
    try {
        let query = `
            SELECT 
                b.id,
                b.customer_id,
                b.vehicle_id,
                b.rent_start_date,
                b.rent_end_date,
                b.total_price,
                b.status,
                v.vehicle_name,
                v.daily_rent_price,
                u.name as customer_name,
                u.email as customer_email
             FROM bookings b
             JOIN vehicles v ON b.vehicle_id = v.id
             JOIN users u ON b.customer_id = u.id
        `;
        
        let values: any[] = [];
        
        // Customer can only view their own bookings
        if (userRole === 'customer') {
            query += ` WHERE b.customer_id = $1`;
            values = [userId];
        }
        
        query += ` ORDER BY b.rent_start_date DESC`;

        const result = await pool.query(query, values);
  const formattedBookings = result.rows.map(booking => {
            if (userRole === "customer") {
                return {
                    id: booking.id,
                    vehicle_id: booking.vehicle_id,
                    rent_start_date: booking.rent_start_date,
                    rent_end_date: booking.rent_end_date,
                    total_price: parseFloat(booking.total_price),
                    status: booking.status,
                    vehicle: {
                        vehicle_name: booking.vehicle_name,
                        registration_number: booking.registration_number,
                        type: booking.type
                    }
                };
            } else {
                // Admin or staff full view
                return {
                    id: booking.id,
                    customer_id: booking.customer_id,
                    vehicle_id: booking.vehicle_id,
                    rent_start_date: booking.rent_start_date,
                    rent_end_date: booking.rent_end_date,
                    total_price: parseFloat(booking.total_price),
                    status: booking.status,
                    vehicle: {
                        vehicle_name: booking.vehicle_name,
                        daily_rent_price: parseFloat(booking.daily_rent_price)
                    },
                    customer: {
                        name: booking.customer_name,
                        email: booking.customer_email
                    }
                };
            }
        });
        // Return different response for customer
        if (userRole === "customer") {
            return {
                success: true,
                message: "Your bookings retrieved successfully",
                data: formattedBookings
            };
        }

        // Return admin/staff format
        return {
            success: true,
            message: "Bookings retrieved successfully",
            data: formattedBookings
        };
    } catch (error) {
        throw error;
    }
};

// Update booking - Cancel (customer) or Mark as returned (admin)
const updateBooking = async (
    bookingId:any, 
    userId: any, 
    userRole: string, 
    action: 'cancel' | 'return'
) => {
    
    try {
        await pool.query('BEGIN');

        // Get booking details
        const bookingResult = await pool.query(
            `SELECT 
                id, 
                customer_id, 
                vehicle_id, 
                status, 
                rent_start_date,
                rent_end_date
             FROM bookings
             WHERE id = $1`,
            [bookingId]
        );

        if (bookingResult.rows.length === 0) {
            throw new Error('Booking not found');
        }

        const booking = bookingResult.rows[0];

        // Handle CANCEL action (Customer only, before start date)
        if (action === 'cancel') {
            // Only customer can cancel
            if (userRole !== 'customer') {
                throw new Error('Only customers can cancel bookings');
            }

            // Check if user owns the booking
            if (booking.customer_id !== userId) {
                throw new Error('Unauthorized to cancel this booking');
            }

            // Check if booking is already cancelled or returned
            if (booking.status === 'cancelled') {
                throw new Error('Booking is already cancelled');
            }

            if (booking.status === 'returned') {
                throw new Error('Cannot cancel a returned booking');
            }

            // Check if cancellation is before start date
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const startDate = new Date(booking.rent_start_date);
            startDate.setHours(0, 0, 0, 0);

            if (today >= startDate) {
                throw new Error('Cannot cancel booking on or after the start date');
            }

            // Update booking status to cancelled
            await pool.query(
                `UPDATE bookings SET status = 'cancelled' WHERE id = $1`,
                [bookingId]
            );

            // Update vehicle status to available
            await pool.query(
                `UPDATE vehicles 
                 SET availability_status = 'available' 
                 WHERE id = $1`,
                [booking.vehicle_id]
            );

            await pool.query('COMMIT');

            return { 
                success: true,
                message: 'Booking cancelled successfully' 
            };
        }

        // Handle RETURN action (Admin only)
        if (action === 'return') {
            // Only admin can mark as returned
            if (userRole !== 'admin') {
                throw new Error('Only admin can mark bookings as returned');
            }

            // Check if booking is already returned
            if (booking.status === 'returned') {
                throw new Error('Booking is already marked as returned');
            }

            // Check if booking is cancelled
            if (booking.status === 'cancelled') {
                throw new Error('Cannot return a cancelled booking');
            }

            // Update booking status to returned
            await pool.query(
                `UPDATE bookings SET status = 'returned' WHERE id = $1`,
                [bookingId]
            );

            // Update vehicle status to available
            await pool.query(
                `UPDATE vehicles 
                 SET availability_status = 'available' 
                 WHERE id = $1`,
                [booking.vehicle_id]
            );

            await pool.query('COMMIT');

            return { 
                success: true,
                message: 'Booking marked as returned successfully' 
            };
        }

        throw new Error('Invalid action');

    } catch (error) {
        await pool.query('ROLLBACK');
        throw error;
    } 
};

// Auto-mark bookings as returned when rental period ends (cron job function)
const autoReturnExpiredBookings = async () => {
    
    
    try {
        await pool.query('BEGIN');

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find all active bookings where rent_end_date has passed
        const expiredBookings = await pool.query(
            `SELECT id, vehicle_id 
             FROM bookings 
             WHERE status = 'active' 
             AND rent_end_date < $1`,
            [today]
        );

        if (expiredBookings.rows.length > 0) {
            const bookingIds = expiredBookings.rows.map(b => b.id);
            const vehicleIds = expiredBookings.rows.map(b => b.vehicle_id);

            // Update bookings to returned
            await pool.query(
                `UPDATE bookings 
                 SET status = 'returned' 
                 WHERE id = ANY($1)`,
                [bookingIds]
            );

            // Update vehicles to available
            await pool.query(
                `UPDATE vehicles 
                 SET availability_status = 'available' 
                 WHERE id = ANY($1)`,
                [vehicleIds]
            );

            await pool.query('COMMIT');

            console.log(`Auto-returned ${expiredBookings.rows.length} expired bookings`);
            return { 
                count: expiredBookings.rows.length,
                message: `${expiredBookings.rows.length} bookings auto-returned` 
            };
        }

        await pool.query('COMMIT');
        return { count: 0, message: 'No expired bookings to return' };

    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('Auto-return error:', error);
        throw error;
    } 
};

const bookingServices = { 
    addBooking, 
    getBookings,
    updateBooking,
    autoReturnExpiredBookings
};

export default bookingServices;