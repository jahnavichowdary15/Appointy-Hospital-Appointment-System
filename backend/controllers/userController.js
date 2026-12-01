
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";


// Helper: escape special characters in email for regex
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// Helper: find email without case sensitivity
const findUserByEmail = async (email) => {
    const normalizedEmail = String(email).trim();

    return userModel.findOne({
        email: {
            $regex: `^${escapeRegex(normalizedEmail)}$`,
            $options: "i"
        }
    });
};


// Helper: create JWT token
const createToken = (id) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in backend .env");
    }

    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};


// ==========================================
// 1. REGISTER USER
// ==========================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Missing Details"
            });
        }

        const normalizedName = String(name).trim();
        const normalizedEmail = String(email).trim().toLowerCase();

        if (!normalizedName) {
            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }

        if (!validator.isEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // Check whether user already exists
        const existingUser = await findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered. Please log in."
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword
        });

        const user = await newUser.save();

        const token = createToken(user._id.toString());

        return res.status(201).json({
            success: true,
            token,
            message: "Registration successful"
        });

    } catch (error) {
        console.error("Register User Error:", error);

        // Handle duplicate MongoDB email index
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered. Please log in."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to register user"
        });
    }
};


// ==========================================
// 2. LOGIN USER
// ==========================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await findUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User does not exist"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const token = createToken(user._id.toString());

        return res.json({
            success: true,
            token,
            message: "Login successful"
        });

    } catch (error) {
        console.error("Login User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to login"
        });
    }
};


// ==========================================
// 3. GET USER PROFILE
// ==========================================

const getProfile = async (req, res) => {
    try {
        const { userId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const userData = await userModel
            .findById(userId)
            .select("-password");

        if (!userData) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.json({
            success: true,
            userData
        });

    } catch (error) {
        console.error("Get Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to get profile"
        });
    }
};


// ==========================================
// 4. UPDATE USER PROFILE
// ==========================================

const updateProfile = async (req, res) => {
    try {
        const {
            userId,
            name,
            phone,
            address,
            dob,
            gender
        } = req.body;

        const imageFile = req.file;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (!name || !phone || !dob || !gender) {
            return res.status(400).json({
                success: false,
                message: "Missing profile details"
            });
        }

        const parsedAddress =
            typeof address === "string"
                ? JSON.parse(address || "{}")
                : address || {};

        const updatedData = {
            name: String(name).trim(),
            phone,
            address: parsedAddress,
            dob,
            gender
        };

        // Upload profile image if supplied
        if (imageFile) {
            const imageUpload = await cloudinary.uploader.upload(
                imageFile.path,
                {
                    resource_type: "image"
                }
            );

            updatedData.image = imageUpload.secure_url;
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            updatedData,
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.json({
            success: true,
            message: "Profile Updated",
            userData: updatedUser
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};


// ==========================================
// 5. BOOK APPOINTMENT
// ==========================================

const bookAppointment = async (req, res) => {
    let slotReserved = false;
    let reservedDocId = null;
    let slotPath = null;
    let slotTime = null;

    try {
        const { userId, docId, slotDate } = req.body;
        slotTime = req.body.slotTime;

        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(docId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient or doctor ID"
            });
        }

        if (!slotDate || !slotTime) {
            return res.status(400).json({
                success: false,
                message: "Appointment date and time are required"
            });
        }

        const userData = await userModel
            .findById(userId)
            .select("-password");

        if (!userData) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        const docData = await doctorModel
            .findById(docId)
            .select("-password");

        if (!docData) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        if (!docData.available) {
            return res.status(400).json({
                success: false,
                message: "Doctor is not available"
            });
        }

        // Reserve the selected slot atomically
        slotPath = `slots_booked.${slotDate}`;

        const reservedDoctor = await doctorModel.findOneAndUpdate(
            {
                _id: docId,
                available: true,
                [slotPath]: { $ne: slotTime }
            },
            {
                $addToSet: {
                    [slotPath]: slotTime
                }
            },
            {
                new: true
            }
        );

        if (!reservedDoctor) {
            const latestDoctor = await doctorModel.findById(docId);

            if (!latestDoctor || !latestDoctor.available) {
                return res.status(400).json({
                    success: false,
                    message: "Doctor is not available"
                });
            }

            return res.status(409).json({
                success: false,
                message: "Slot is already booked. Please select another slot."
            });
        }

        slotReserved = true;
        reservedDocId = docId;

        // Create safe appointment snapshots
        const doctorSnapshot = docData.toObject();

        delete doctorSnapshot.password;
        delete doctorSnapshot.slots_booked;

        const userSnapshot = userData.toObject();

        delete userSnapshot.password;

        const appointmentData = {
            userId: userId.toString(),
            docId: docId.toString(),
            userData: userSnapshot,
            docData: doctorSnapshot,
            amount: docData.fees,
            slotDate,
            slotTime,
            date: Date.now(),

            // Hospital reception payment workflow
            payment: false,
            cancelled: false,
            isCompleted: false
        };

        const newAppointment = new appointmentModel(
            appointmentData
        );

        await newAppointment.save();

        return res.status(201).json({
            success: true,
            message: "Appointment Booked. Please pay at the hospital before consultation.",
            appointmentId: newAppointment._id
        });

    } catch (error) {
        console.error("Book Appointment Error:", error);

        // Release the slot if appointment creation failed
        if (slotReserved && reservedDocId && slotPath && slotTime) {
            try {
                await doctorModel.findByIdAndUpdate(
                    reservedDocId,
                    {
                        $pull: {
                            [slotPath]: slotTime
                        }
                    }
                );
            } catch (rollbackError) {
                console.error(
                    "Unable to release reserved slot:",
                    rollbackError
                );
            }
        }

        return res.status(500).json({
            success: false,
            message: "Unable to book appointment"
        });
    }
};


// ==========================================
// 6. CANCEL APPOINTMENT
// ==========================================

const cancelAppointment = async (req, res) => {
    try {
        const { userId, appointmentId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        const appointmentData = await appointmentModel.findById(
            appointmentId
        );

        if (!appointmentData) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        // Verify that this appointment belongs to the patient
        if (String(appointmentData.userId) !== String(userId)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized action"
            });
        }

        if (appointmentData.cancelled) {
            return res.json({
                success: true,
                message: "Appointment is already cancelled"
            });
        }

        // Mark appointment as cancelled
        appointmentData.cancelled = true;

        await appointmentData.save();

        // Release the doctor's booked slot
        const {
            docId,
            slotDate,
            slotTime
        } = appointmentData;

        await doctorModel.findByIdAndUpdate(
            docId,
            {
                $pull: {
                    [`slots_booked.${slotDate}`]: slotTime
                }
            }
        );

        return res.json({
            success: true,
            message: "Appointment Cancelled"
        });

    } catch (error) {
        console.error("Cancel Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel appointment"
        });
    }
};


// ==========================================
// 7. LIST USER APPOINTMENTS
// ==========================================

const listAppointment = async (req, res) => {
    try {
        const { userId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const appointments = await appointmentModel
            .find({ userId })
            .sort({ date: -1 });

        return res.json({
            success: true,
            appointments
        });

    } catch (error) {
        console.error("List Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch appointments"
        });
    }
};


// ==========================================
// EXPORT ALL USER CONTROLLER FUNCTIONS
// ==========================================

export {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    bookAppointment,
    listAppointment,
    cancelAppointment
};
