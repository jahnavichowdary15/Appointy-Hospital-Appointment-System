import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import userModel from "../models/userModel.js"
import hospitalModel from "../models/hospitalModel.js"

// API for admin login

// API for admin login
const loginAdmin = async (req, res) => {
    try {

        const { email, password } = req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign(email + password, process.env.JWT_SECRET)
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}


// API for adding Doctor
const addDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address, hospitalId } = req.body;
    const imageFile = req.file;

    if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address || !hospitalId) {
      return res.status(400).json({ success: false, message: "Missing Details" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Please enter a strong password" });
    }

    const hospital = await hospitalModel.findOne({ _id: hospitalId, available: true });
    if (!hospital) {
      return res.status(400).json({ success: false, message: "Please select a valid, active hospital." });
    }

    if (!imageFile) {
      return res.status(400).json({ success: false, message: "Doctor image is required." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
    const imageUrl = imageUpload.secure_url;

    const doctorData = {
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      hospitalId: hospital._id,
      degree,
      experience,
      about,
      fees,
      address: JSON.parse(address),
      date: Date.now()
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    res.status(200).json({ success: true, message: "Doctor Added" });

  } catch (error) {
    console.error("Error adding doctor:", error);
    res.status(500).json({ success: false, message: error.message || "Internal Server Error" });
  }
};

// API for appointment cancellation
const appointmentCancel = async (req, res) => {
    try {

        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        
        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        // releasing doctor slot 
        const { docId, slotDate, slotTime } = appointmentData

        const doctorData = await doctorModel.findById(docId)

        let slots_booked = doctorData.slots_booked

        slots_booked[slotDate] = slots_booked[slotDate].filter(e => e !== slotTime)

        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment Cancelled' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


// Mark an appointment as paid at the hospital reception.
const markAppointmentPaid = async (req, res) => {
    try {
        const { appointmentId } = req.body;
        const appointment = await appointmentModel.findById(appointmentId);

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }
        if (appointment.cancelled) {
            return res.status(400).json({ success: false, message: "Cancelled appointments cannot be marked as paid" });
        }
        if (appointment.payment) {
            return res.json({ success: true, message: "Appointment is already marked as paid" });
        }

        appointment.payment = true;
        await appointment.save();
        return res.json({ success: true, message: "Hospital payment recorded successfully" });
    } catch (error) {
        console.error("Error recording hospital payment:", error);
        return res.status(500).json({ success: false, message: "Unable to record payment" });
    }
};

// Archive a doctor without deleting appointment history
const archiveDoctor = async (req, res) => {
    try {
        const { docId } = req.body;

        if (!docId) {
            return res.status(400).json({
                success: false,
                message: "Doctor ID is required"
            });
        }
    
        const doctor = await doctorModel.findById(docId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        // Protect appointments that are not yet completed or cancelled
        const activeAppointment = await appointmentModel.findOne({
            docId: String(docId),
            cancelled: false,
            isCompleted: false
        });

        if (activeAppointment) {
            return res.status(409).json({
                success: false,
                message: "This doctor has an active appointment. Complete or cancel it before removing the doctor."
            });
        }

        doctor.isArchived = true;
        doctor.available = false;

        await doctor.save();

        return res.json({
            success: true,
            message: "Doctor removed from the active doctor list successfully"
        });

    } catch (error) {
        console.error("Archive Doctor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove doctor"
        });
    }
};


const allDoctors = async (req, res) => {
    try {

       const doctors = await doctorModel
    .find({ isArchived: { $ne: true } })
    .select('-password');
        res.json({ success: true, doctors })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get all appointments list
const appointmentsAdmin = async (req, res) => {
    try {

        const appointments = await appointmentModel.find({})
        res.json({ success: true, appointments })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// API to get dashboard data for admin panel
const adminDashboard = async (req, res) => {
    try {

        const doctors = await doctorModel.find({})
        const users = await userModel.find({})
        const appointments = await appointmentModel.find({})

        const dashData = {
            doctors: doctors.length,
            appointments: appointments.length,
            patients: users.length,
            latestAppointments: appointments.reverse().slice(0,5)
        }

        res.json({ success: true, dashData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}
export {
    loginAdmin,
    addDoctor,
    allDoctors,
    appointmentsAdmin,
    appointmentCancel,
    adminDashboard,
    markAppointmentPaid,
    archiveDoctor
};