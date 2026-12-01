
import jwt from "jsonwebtoken";

const authAdmin = async (req, res, next) => {
    try {
        const token = req.headers.atoken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Admin token missing. Please login again."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        next();

    } catch (error) {
        console.error("Admin Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired admin session. Please login again."
        });
    }
};

export default authAdmin;
