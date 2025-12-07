import dotenv from 'dotenv'
import path from 'path'
dotenv.config({path:path.join(process.cwd(),'.env')})
const config = {
    connection_str:process.env.CONNECTION_STR || 'development',
    port:process.env.PORT || 5000,
    database_url:process.env.DATABASE_URL,
    jwt_secret:process.env.JWT_SECRET,
    jwt_expires_in:process.env.JWT_EXPIRES_IN,
    node_env:process.env.NODE_ENV,
    client_url:process.env.CLIENT_URL
}

export default config