import express from 'express'
import config from './config'
import createTable from './config/db'
import { authRoutes } from './modules/auth/auth.routes'
import { userRouters } from './modules/user/user.routes'
import { vehicleRoutes } from './modules/vehicles/vehicles.routes'
import { startBookingCronJobs } from './config/bookingCron'
import bookingRoutes from './modules/bookings/booking.routes'

const app = express()
// parse application/json
 app.use(express.json())
const port = config.port
// Start cron jobs
startBookingCronJobs();
//initialize database
createTable()

//create user routes
app.use('/api/v1', authRoutes)
//login user routes
app.use('/api/v1',authRoutes)
//user routes
app.use('/api/v1',userRouters)
//get user by id
app.use('/api/v1',userRouters)
//delete user
app.use('/api/v1',userRouters)
//update user
app.use('/api/v1',userRouters)
//create vehicle
app.use('/api/v1',vehicleRoutes)
//get all vehicles
app.use('/api/v1',vehicleRoutes)
//get vehicle by id
app.use('/api/v1',vehicleRoutes)
//delete vehicle
app.use('/api/v1',vehicleRoutes)
//update vehicle
app.use('/api/v1',vehicleRoutes)
//add booking
app.use('/api/v1',bookingRoutes)
//get all bookings
app.use('/api/v1',bookingRoutes)
//update booking
app.use('/api/v1',bookingRoutes)

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})