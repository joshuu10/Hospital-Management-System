# Hospital Management System (HMS)

Enterprise-grade Hospital Management System built with Laravel (backend) and React + TypeScript + Material UI (frontend).

## Features

- **Multi-tenant Architecture**: Support for multiple hospitals with data isolation
- **Role-Based Access Control (RBAC)**: Comprehensive permissions system with 12+ roles
- **Patient Management**: Registration, demographics, medical history
- **Appointments & Scheduling**: Appointment booking and queue management
- **Clinical Records**: Encounters, vitals, diagnoses, notes
- **Lab & Imaging Orders**: Complete workflow from order to results
- **Pharmacy Management**: Prescriptions, drug inventory, stock movements
- **Billing & Payments**: Invoices, payments, receipts
- **Admissions**: Inpatient management with bed assignment
- **Reports & Dashboards**: Analytics with charts and KPIs
- **Theme Customization**: Light/dark mode, color picker, gradients
- **Audit Logging**: Complete activity tracking
- **API Documentation**: OpenAPI/Swagger integration

## Tech Stack

### Backend
- Laravel 11.x
- Laravel Sanctum (API Authentication)
- Spatie Laravel Permission (RBAC)
- Spatie Laravel Activity Log (Audit)
- L5-Swagger (API Documentation)
- DomPDF (Receipt generation)
- SQLite (default), MySQL/PostgreSQL ready

### Frontend
- React 18 + TypeScript
- Vite
- Material UI (MUI) v5
- MUI X DataGrid
- Recharts (Charts)
- React Router v6
- React Hook Form + Zod
- Axios
- Notistack (Notifications)

## Quick Start

### Prerequisites
- PHP 8.1+
- Composer
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Create SQLite database (if using SQLite)
# Windows: type nul > database\database.sqlite
# Linux/Mac: touch database/database.sqlite

# Run migrations (creates all tables including password_reset_tokens, patients.user_id, etc.)
php artisan migrate

# Seed roles, permissions, hospitals, users, departments, patients, services, drugs, appointments
php artisan db:seed

# (Optional) Link storage for logos: php artisan storage:link

# Start development server
php artisan serve
```

Backend runs at **http://localhost:8000**. API base: **http://localhost:8000/api/v1**.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env with API URL (optional; defaults to http://localhost:8000/api/v1)
# echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env

# Start development server
npm run dev
```

Frontend runs at **http://localhost:5173**. Log in with seeded credentials; theme preferences persist via `POST /settings/theme` when saved in Settings.

### Patient Portal
- Staff with "create portal account" can create a portal account for a patient: `POST /api/v1/patients/{id}/portal-account` with `email` and optional `name`. A set-password link is emailed.
- Patient users use **Patient Portal** (sidebar) and see only their own data via `/api/v1/portal/me`, `/portal/appointments`, `/portal/invoices`, `/portal/results`, `/portal/prescriptions`.

## Default Credentials

After seeding, you can login with any of these accounts:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@hms.com | password |
| Hospital Admin | admin@hms.com | password |
| Doctor | doctor@hms.com | password |
| Nurse | nurse@hms.com | password |
| Receptionist | receptionist@hms.com | password |
| Lab Technician | labtech@hms.com | password |
| Radiology Technician | radtech@hms.com | password |
| Pharmacist | pharmacist@hms.com | password |
| Cashier | cashier@hms.com | password |
| Accountant | accountant@hms.com | password |

## API Documentation (OpenAPI/Swagger)

- **View docs**: Once the backend is running, open [http://localhost:8000/api/documentation](http://localhost:8000/api/documentation) (requires `darkaonline/l5-swagger` to be installed).
- **Generate/refresh**: After installing dependencies, run `php artisan l5-swagger:generate` to generate the OpenAPI spec from controller annotations.
- API base: `http://localhost:8000/api/v1`. Use Bearer token (Sanctum) for protected routes.

## Project Structure

```
Hospital Management System/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   └── Api/V1/  # API Controllers
│   │   │   ├── Requests/    # Form Requests
│   │   │   └── Resources/   # API Resources
│   │   └── Models/          # Eloquent Models
│   ├── database/
│   │   ├── migrations/      # Database Migrations
│   │   └── seeders/         # Database Seeders
│   └── routes/
│       └── api.php          # API Routes
│
└── frontend/                # React Application
    ├── src/
    │   ├── components/     # Reusable Components
    │   ├── contexts/        # React Contexts
    │   ├── pages/           # Page Components
    │   ├── services/        # API Services
    │   └── types/           # TypeScript Types
    └── public/              # Static Assets
```

## Key Modules

### 1. Patient Management
- Patient registration with unique patient numbers
- Demographics, insurance information
- Search and filter capabilities

### 2. Appointments & Queue
- Appointment scheduling
- Check-in process
- Real-time queue management
- Priority-based queueing

### 3. Clinical Workflow
- Encounter creation from queue
- Vital signs recording
- Diagnosis and notes
- ICD-10 code support

### 4. Lab & Imaging
- Order creation
- Sample collection tracking
- Results entry and verification
- Report generation

### 5. Pharmacy
- Prescription management
- Drug inventory
- Stock movements (IN/OUT/ADJUST)
- Low stock alerts

### 6. Billing
- Invoice generation
- Multiple payment methods
- Insurance coverage
- Receipt generation

### 7. Reports
- Dashboard with KPIs
- Visit trends
- Revenue analytics
- Top services

## Roles & Permissions

The system includes 12 roles with granular permissions:

- **Super Admin**: Full system access, multi-hospital management
- **Hospital Admin**: Hospital-level administration
- **Doctor**: Clinical workflows, prescriptions, orders
- **Nurse**: Vitals, triage, encounter support
- **Receptionist**: Patient registration, appointments, queue
- **Lab Technician**: Lab order processing, results entry
- **Radiology Technician**: Imaging orders, reports
- **Pharmacist**: Prescription dispensing, inventory
- **Cashier**: Billing, payments
- **Accountant**: Reports, exports
- **Patient**: Portal access (appointments, invoices, results)
- **Insurance Officer**: Claims processing (optional)

## Development

### Running Tests

```bash
# Backend tests
cd backend
php artisan test

# Frontend tests (if configured)
cd frontend
npm test
```

### Database Configuration

By default, the system uses SQLite for easy setup. To use MySQL or PostgreSQL:

1. Update `backend/.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hms
DB_USERNAME=root
DB_PASSWORD=your_password
```

2. Run migrations:
```bash
php artisan migrate
php artisan db:seed
```

## Production Deployment

1. Set `APP_ENV=production` and `APP_DEBUG=false` in `.env`
2. Run `php artisan config:cache` and `php artisan route:cache`
3. Build frontend: `npm run build`
4. Serve frontend build files via web server (nginx/apache)
5. Configure proper CORS and Sanctum domains

## License

MIT

## Support

For issues and questions, please refer to the documentation or create an issue in the repository.
