// jobs/bookingCron.ts
import cron from 'node-cron';
import bookingServices from '../modules/bookings/booking.services';


// Run every day at midnight (00:00)
export const startBookingCronJobs = () => {
    // Run at midnight every day
    cron.schedule('0 0 * * *', async () => {
        console.log('Running auto-return expired bookings job...');
        try {
            const result = await bookingServices.autoReturnExpiredBookings();
            console.log(result.message);
        } catch (error) {
            console.error('Cron job error:', error);
        }
    });

    console.log('Booking cron jobs started');
};