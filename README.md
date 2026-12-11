# EventHub – Event Ticket Booking System

EventHub is a full-stack event ticket booking application that allows users to discover upcoming events, search and filter events, reserve tickets, manage bookings and cancel reservations. Administrators can create, update and delete events and manage ticket availability.

Developed by **Himanshu Saha** for the Incubyte technical assessment.

## Features

### User Features

- User registration and secure login
- JWT-based authentication
- Browse upcoming events
- Search and filter by name, venue, category, date and price
- Book multiple tickets
- Automatic ticket price calculation
- View personal booking history
- Cancel eligible bookings
- Automatic seat restoration after cancellation
- Sold-out event handling

### Admin Features

- Role-based admin authorization
- Admin dashboard with event statistics
- Create new events
- Edit existing events
- Delete eligible events
- Add available seats
- Unique event code validation
- Protection against stale seat inventory updates

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | Argon2 |
| API Integration | Axios |
| Backend Testing | Pytest |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git and GitHub |

## System Architecture

```text
React Frontend
      |
      | REST API / JSON / JWT
      |
FastAPI Backend
      |
Service and Business Logic
      |
SQLAlchemy ORM
      |
SQLite Database
```

## Project Structure

```text
EventHub/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── dependencies.py
│   │   └── create_admin.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── tests/
│   └── package.json
├── prompts/
├── reports/
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3
- Node.js and npm
- Git

### Clone the Repository

```bash
git clone https://github.com/sahahimanshu/EventHub.git
cd EventHub
```

### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create the environment configuration:

```powershell
Copy-Item .env.example .env
```

Generate a secure secret key:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Update the `.env` file with the generated secret:

```env
SECRET_KEY=your_generated_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend URL: http://localhost:8000

Swagger API documentation: http://localhost:8000/docs

### Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Configure the frontend environment:

```env
VITE_API_URL=http://localhost:8000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Admin Account Setup

From the backend directory with the virtual environment activated, run:

```bash
python -m app.create_admin
```

Enter the administrator name, email and password when prompted.

Login through the normal login page using the administrator credentials.

Admin Dashboard: http://localhost:5173/admin

Administrator credentials are not hardcoded or committed to the repository.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Get current user |
| GET | /api/events | List upcoming events |
| GET | /api/events/search | Search and filter events |
| POST | /api/events | Create event (admin) |
| PUT | /api/events/:id | Update event (admin) |
| DELETE | /api/events/:id | Delete event (admin) |
| POST | /api/events/:id/book | Book tickets |
| POST | /api/events/:id/add-seats | Add seats (admin) |
| GET | /api/bookings/me | Get personal bookings |
| POST | /api/bookings/:id/cancel | Cancel booking |

## Business Rules

- Event codes must be unique.
- Ticket quantities must be positive whole numbers.
- Users cannot book more tickets than available seats.
- Past events cannot be booked.
- Sold-out events cannot accept new bookings.
- Booking amounts are calculated and stored at booking time.
- Users can cancel only their own eligible bookings.
- Cancelled bookings cannot be cancelled again.
- Successful cancellation restores reserved seats.
- Administrative operations require administrator privileges.
- Events with booking history cannot be deleted.
- Seat inventory is protected against concurrent booking and stale administrative updates.

## Testing

The project follows a Test-Driven Development approach using the Red-Green-Refactor methodology.

### Backend Testing

```bash
cd backend
python -m pytest -v
```

Generate coverage and test reports:

```bash
python -m pytest -v --cov=app --cov-report=term-missing --cov-report=html:../reports/coverage --junitxml=../reports/backend-test-results.xml
```

### Frontend Testing

```bash
cd frontend
npm test
```

Generate frontend coverage:

```bash
npm run test:coverage
```

Production build:

```bash
npm run build
```

### Verified Test Results

| Test Suite | Passed | Failed |
|---|---:|---:|
| Backend | 58 | 0 |
| Frontend Authentication | 6 | 0 |
| Frontend Events | 6 | 0 |
| Frontend Bookings | 8 | 0 |
| Frontend Admin | 10 | 0 |
| **Total** | **88** | **0** |

Backend statement coverage: **92%**

Frontend production build: **Successful**

The frontend tests cover interface rendering, user interactions, booking management and route protection. Backend tests cover API behavior, validation, authorization, booking rules and database integrity.

## Test-Driven Development

The development workflow includes:

1. RED – Write tests for expected functionality.
2. GREEN – Implement functionality to satisfy the tests.
3. REFACTOR – Improve implementation while maintaining passing tests.
4. Commit incremental changes to GitHub.

The repository commit history records the incremental development process.

## Screenshots

Project screenshots are stored in the `screenshots/` directory.

The screenshots demonstrate authentication, event discovery, administrative event management, ticket booking, booking history and cancellation.

## My AI Usage

### AI Tool Used

ChatGPT was used as an AI-assisted development tool throughout the project.

### How AI Was Used

- Understanding the assessment requirements.
- Planning the application architecture.
- Designing database models and REST API endpoints.
- Generating and reviewing test cases.
- Assisting with backend and frontend implementation.
- Debugging errors and resolving dependency issues.
- Improving validation and authorization.
- Reviewing booking and seat inventory logic.
- Preparing Git commands and project documentation.

### My Contribution

I configured the development environment, created and maintained the project files, executed the application, ran automated tests, investigated errors, verified functionality and managed the GitHub repository.

AI-generated suggestions were incorporated into the project through an iterative development and testing process.

### Reflection

AI assistance helped accelerate development and understand unfamiliar technologies such as FastAPI, SQLAlchemy and frontend testing with Vitest.

The project reinforced the importance of verifying generated code through automated tests, checking API responses, protecting database integrity and understanding the implementation rather than relying solely on generated solutions.

AI-assisted commits include a ChatGPT co-author trailer.

AI conversation records are maintained in the `prompts/` directory.

## Future Enhancements

- Online payment integration
- Email booking confirmations
- QR-code-based event tickets
- Event images
- Advanced analytics
- Cloud deployment

## Author

**Himanshu Saha**

GitHub: https://github.com/sahahimanshu

## Repository

https://github.com/sahahimanshu/EventHub