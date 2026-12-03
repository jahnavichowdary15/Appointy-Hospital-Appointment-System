## Live Demo
- Admin Dashboard:appointy-admin-five.vercel.app

# Hospital Appointment Booking System

A MERN-stack semester project for booking hospital appointments. Patients can find doctors, select an available date and time, and book an appointment online. **Patients pay at the hospital reception before consultation; this application does not collect online payments.** Reception/admin staff record the payment in the admin panel, and doctors can complete an appointment only after payment has been recorded.

## User roles

- **Patient:** register/login, browse doctors by speciality, view doctor details, book/cancel appointments, manage profile, and view appointment/payment status.
- **Admin/reception:** log in, add/manage doctors, view appointments, cancel appointments, and mark hospital-reception payments as received.
- **Doctor:** log in, manage availability and profile, view assigned appointments, and mark an appointment complete after reception has recorded payment.

## Tech stack

- React + Vite (patient frontend and admin/doctor portal)
- Node.js + Express REST API
- MongoDB + Mongoose
- JWT authentication and bcrypt password hashing
- Cloudinary for profile/doctor image storage

## Appointment and payment workflow

1. A patient selects a doctor, date, and available time slot.
2. The backend creates the appointment with `payment: false` (payment pending).
3. The patient visits the hospital and pays at reception before consultation.
4. Admin/reception marks the appointment as paid in the admin appointments page.
5. The doctor can mark the appointment completed only after it is paid.

There is no Razorpay/Stripe integration and no online checkout. The `payment` field is a status flag only; it does not process or transfer money.

## Project structure

```text
DoctorCare-master/
├── frontend/   # Patient React application
├── admin/      # Admin and doctor React portal
└── backend/    # Express API, models, controllers and routes
```

## Local setup

### 1. Requirements

- Node.js (LTS) and npm
- MongoDB Atlas account or local MongoDB
- Cloudinary account (used for uploaded doctor/profile images)

### 2. Configure environment files

Copy each `.env.example` to `.env` in its respective folder and enter your own values. Never commit `.env` files.

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
cd ../admin && npm install
```

### 4. Run the applications in separate terminals

```bash
# Terminal 1
cd backend && npm run server

# Terminal 2
cd frontend && npm run dev

# Terminal 3
cd admin && npm run dev
```

The backend defaults to port 4000. Set `VITE_BACKEND_URL` in both React apps to the backend URL.

## Deployment

- Deploy `backend` as a Node web service (for example Render).
- Deploy `frontend` and `admin` as separate Vite projects (for example Vercel).
- Use MongoDB Atlas for the production database and configure Cloudinary credentials in the backend service environment.
- Set the production backend URL as `VITE_BACKEND_URL` in both frontend deployments.
- Configure CORS to allow only the deployed frontend and admin origins before production.


## Hospital directory (DoctorCare update)

- Admins can add hospitals from the Admin Panel → Hospitals.
- Hospital records include name, state, city, address, phone, optional image URL, specialities and description.
- The public Hospitals page filters available hospital records by Indian state and city.
- The Contact page remains separate from hospital search.
- Public APIs: `GET /api/hospital/cities?state=Rajasthan` returns cities with available hospital records; `GET /api/hospital/list?state=Rajasthan&city=Jaipur` returns the hospitals for the selected city.
- Admin APIs (JWT admin token required): `POST /api/admin/add-hospital`, `GET /api/admin/all-hospitals`, `POST /api/admin/hospital-availability`, and `POST /api/admin/delete-hospital`.

Hospitals are not automatically imported from a national registry. An administrator must add and maintain the hospital records shown in search results.
