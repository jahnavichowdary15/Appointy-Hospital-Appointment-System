# Appointy – Hospital Appointment Booking System

Appointy is a web-based hospital appointment booking system developed using the MERN stack. It provides a convenient platform for patients to explore doctors, check their specialities, and book appointments. It also provides separate portals for administrators and doctors to manage hospital appointment activities.

The system is designed to simplify appointment management and improve coordination between patients, doctors, and hospital reception staff.

## Key Features

### Patient Portal
- Patient registration and login.
- Browse doctors by medical speciality.
- View doctor profiles and details.
- Book appointments by selecting a doctor, date, and available time slot.
- View booked appointments and their status.
- Cancel appointments.
- Manage personal profile information.

### Admin Portal
- Secure admin login.
- Add and manage doctor information.
- View and manage patient appointments.
- Cancel appointments when required.
- Update appointment payment status after receiving payment at the hospital.

### Doctor Portal
- Secure doctor login.
- View assigned appointments.
- Manage doctor profile and availability.
- View appointment details.
- Mark appointments as completed after payment has been confirmed by reception.

## Payment Workflow

Appointy follows an offline hospital payment process.

1. The patient selects a doctor and books an available appointment slot.
2. The appointment is initially recorded with payment pending.
3. The patient visits the hospital and pays at the reception counter.
4. The admin or reception staff updates the payment status through the admin portal.
5. Once payment is recorded, the doctor can mark the appointment as completed.

**Note:** This project does not currently process online payments. It does not use Razorpay or Stripe. The payment status in the application is used only to track whether payment has been received at the hospital.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interfaces |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | Backend API and server |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JWT | User authentication |
| bcrypt | Password hashing |
| Cloudinary | Doctor and profile image storage |
| Tailwind CSS | Frontend styling |

## Project Structure

```text
Appointy-master/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── admin/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── backend/
    ├── config/
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    └── package.json
```

### Folder Description

- **frontend:** Patient-facing React application.
- **admin:** Admin and doctor portal built with React.
- **backend:** Express server, API routes, controllers, database models, and backend configuration.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account or local MongoDB installation
- Cloudinary account for image storage

### Step 1: Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate into the project folder:

```bash
cd Appointy-master
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Patient Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 4: Install Admin Frontend Dependencies

Open another terminal:

```bash
cd admin
npm install
```

### Step 5: Configure Environment Variables

Create the required `.env` files in the respective project folders.

Configure the necessary values for:

- MongoDB connection.
- JWT authentication secret.
- Cloudinary credentials.
- Backend port.
- Backend API URL in the frontend applications.

Set `VITE_BACKEND_URL` in both frontend applications to point to the backend API.

Use your own credentials and never upload private `.env` files to a public repository.

### Step 6: Run the Application

Run each application in a separate terminal.

**Backend:**

```bash
cd backend
npm run server
```

**Patient Frontend:**

```bash
cd frontend
npm run dev
```

**Admin and Doctor Portal:**

```bash
cd admin
npm run dev
```

Open the local URLs displayed by Vite in your browser.

## Deployment

The project can be deployed using the following services:

- **Backend:** Render
- **Patient Frontend:** Vercel
- **Admin and Doctor Portal:** Vercel
- **Database:** MongoDB Atlas
- **Image Storage:** Cloudinary

For production deployment, configure the backend URL, environment variables, and CORS settings correctly.

## Security Considerations

- JWT-based authentication.
- Password hashing using bcrypt.
- Environment variables for sensitive credentials.
- Backend API protection through authentication and authorization.
- CORS configuration for frontend access.

## Project Purpose

The purpose of Appointy is to provide a simple and organized digital system for managing hospital appointments. It brings patients, doctors, and administrative staff together through separate interfaces and helps reduce manual appointment-management work.

## Acknowledgements

This project was developed as a semester project using the MERN stack. Existing learning resources and reference implementations were used during development. The project was adapted and modified to support its current requirements and functionality.

