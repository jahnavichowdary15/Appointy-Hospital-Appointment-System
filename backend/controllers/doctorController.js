
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

// Doctor login
const loginDoctor = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find doctor by email
    const doctor = await doctorModel.findOne({
      $expr: {
        $eq: [
          {
            $toLower: {
              $trim: { input: "$email" }
            }
          },
          email
        ]
      }
    });

    // Check whether doctor exists
    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: "Doctor account not found. Check registered email."
      });
    }

    // Check whether doctor account is archived
    if (doctor.isArchived) {
      return res.status(401).json({
        success: false,
        message: "This doctor account is no longer active."
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, doctor.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect doctor password."
      });
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: doctor._id },
      process.env.JWT_SECRET
    );

    return res.json({
      success: true,
      token,
      message: "Doctor login successful"
    });

  } catch (error) {
    console.error("Doctor login error:", error);

    return res.status(500).json({
      success: false,
      message: "Doctor login failed"
    });
  }
};


// Get doctor's appointments
const appointmentsDoctor = async (req, res) => {
  try {
    const docId = req.user.id;
    const appointments = await appointmentModel.find({ docId });

    return res.json({
      success: true,
      appointments
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Cancel appointment
const appointmentCancel = async (req, res) => {
  try {
    const docId = req.user.id;
    const { appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);

    if (!appointment || appointment.docId.toString() !== docId) {
      return res.status(403).json({
        success: false,
        message: "Invalid doctor or appointment"
      });
    }

    await appointmentModel.findByIdAndUpdate(
      appointmentId,
      { cancelled: true }
    );

    return res.json({
      success: true,
      message: "Appointment Cancelled"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Complete appointment
const appointmentComplete = async (req, res) => {
  try {
    const docId = req.user.id;
    const { appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);

    if (!appointment || appointment.docId.toString() !== docId) {
      return res.status(403).json({
        success: false,
        message: "Invalid doctor or appointment"
      });
    }

    if (appointment.cancelled) {
      return res.status(400).json({
        success: false,
        message: "Cancelled appointments cannot be completed"
      });
    }

    if (!appointment.payment) {
      return res.status(400).json({
        success: false,
        message: "Patient must pay at the hospital reception before consultation"
      });
    }

    await appointmentModel.findByIdAndUpdate(
      appointmentId,
      { isCompleted: true }
    );

    return res.json({
      success: true,
      message: "Appointment Completed"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get all doctors for patient frontend
const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({
        available: true,
        isArchived: { $ne: true }
      })
      .select("-password -email");

    return res.json({
      success: true,
      doctors
    });

  } catch (error) {
    console.error("Doctor List Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctors"
    });
  }
};


// Toggle doctor's availability
const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;

    if (!docId) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID missing"
      });
    }

    const doctor = await doctorModel.findById(docId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    doctor.available = !doctor.available;
    await doctor.save();

    return res.json({
      success: true,
      message: "Availability changed successfully"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get doctor's profile
const doctorProfile = async (req, res) => {
  try {
    const docId = req.user.id;

    const profile = await doctorModel
      .findById(docId)
      .select("-password");

    return res.json({
      success: true,
      profileData: profile
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update doctor's profile
const updateDoctorProfile = async (req, res) => {
  try {
    const docId = req.user.id;
    const { fees, address, available, about } = req.body;

    await doctorModel.findByIdAndUpdate(docId, {
      fees,
      address,
      available,
      about
    });

    return res.json({
      success: true,
      message: "Profile Updated"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get doctor dashboard data
const doctorDashboard = async (req, res) => {
  try {
    const docId = req.user.id;
    const appointments = await appointmentModel.find({ docId });

    let earnings = 0;
    const patientSet = new Set();

    appointments.forEach((appointment) => {
      if (appointment.payment && !appointment.cancelled) {
        earnings += appointment.amount;
      }

      patientSet.add(appointment.userId.toString());
    });

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patientSet.size,
      latestAppointments: appointments.reverse().slice(0, 5)
    };

    return res.json({
      success: true,
      dashData
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Export all controller functions
export {
  loginDoctor,
  appointmentsDoctor,
  appointmentCancel,
  appointmentComplete,
  doctorList,
  changeAvailability,
  doctorProfile,
  updateDoctorProfile,
  doctorDashboard
};
