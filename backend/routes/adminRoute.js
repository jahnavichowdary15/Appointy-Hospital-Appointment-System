
import express from 'express';

import {
    addDoctor,
    adminDashboard,
    allDoctors,
    appointmentCancel,
    appointmentsAdmin,
    loginAdmin,
    markAppointmentPaid,
    archiveDoctor
} from '../controllers/adminController.js';

import upload from '../middlewares/multer.js';
import authAdmin from '../middlewares/authAdmin.js';
import { changeAvailability } from '../controllers/doctorController.js';
import { loginLimiter } from '../middlewares/rateLimiter.js';
import { addHospital, adminListHospitals, updateHospitalAvailability, deleteHospital } from '../controllers/hospitalController.js';

const adminRouter = express.Router();

adminRouter.post('/login', loginLimiter, loginAdmin);

adminRouter.post(
    '/add-hospital',
    authAdmin,
    upload.single('image'),
    addHospital
);
adminRouter.get('/all-hospitals', authAdmin, adminListHospitals);
adminRouter.post('/hospital-availability', authAdmin, updateHospitalAvailability);
adminRouter.post('/delete-hospital', authAdmin, deleteHospital);

adminRouter.post(
    '/add-doctor',
    authAdmin,
    upload.single('image'),
    addDoctor
);

adminRouter.get('/all-doctors', authAdmin, allDoctors);

adminRouter.post(
    '/change-availability',
    authAdmin,
    changeAvailability
);

adminRouter.get('/appointments', authAdmin, appointmentsAdmin);

adminRouter.post(
    '/cancel-appointment',
    authAdmin,
    appointmentCancel
);

adminRouter.post(
    '/mark-appointment-paid',
    authAdmin,
    markAppointmentPaid
);

adminRouter.get('/dashboard', authAdmin, adminDashboard);

adminRouter.post(
    '/archive-doctor',
    authAdmin,
    archiveDoctor
);

export default adminRouter;
