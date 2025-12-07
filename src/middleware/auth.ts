import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload, TokenExpiredError, JsonWebTokenError } from 'jsonwebtoken';
import config from "../config";

const authMiddleware = (...roles: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const authHeader = req.headers.authorization;
            
            if (!authHeader) {
                return res.status(401).json({ message: 'No token provided' });
            }

            // Extract token (supports "Bearer token" format)
            const token = authHeader.startsWith('Bearer ') 
                ? authHeader.slice(7) 
                : authHeader;

            if (!token) {
                return res.status(401).json({ message: 'Invalid token format' });
            }

            // Verify token
            const decodedToken = jwt.verify(
                token, 
                config.jwt_secret as string
            ) as JwtPayload;

            // Attach user info to request
            req.user = decodedToken;

            // Role-based access control
            if (roles.length > 0 && !roles.includes(decodedToken.role)) {
                return res.status(403).json({ 
                    message: 'Forbidden: Insufficient permissions' 
                });
            }

            next();
        } catch (error) {
            if (error instanceof TokenExpiredError) {
                return res.status(401).json({ message: 'Token expired' });
            }
            
            if (error instanceof JsonWebTokenError) {
                return res.status(401).json({ message: 'Invalid token' });
            }

            console.error('Auth middleware error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    };
};

export default authMiddleware;