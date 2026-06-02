# Preproute - Test Management Application

A comprehensive test management system built with React, TypeScript, and Tailwind CSS. This application enables educators to create, manage, and publish tests with MCQ-format questions.

## 🎯 Features

### 1. **Authentication**
- Secure JWT-based login system
- User credentials stored in localStorage/sessionStorage
- Automatic token refresh in API interceptor
- Protected routes with automatic redirect

### 2. **Dashboard**
- View all created tests in a responsive table layout
- Search and filter tests by name, subject, or status
- Quick statistics: Total tests, Draft tests count
- Actions: Edit, View Questions, Delete
- Create New Test button for quick access

### 3. **Test Creation**
- Multi-step form for test configuration
- Subject selection from API
- Dynamic topic and sub-topic loading based on subject
- Test type selection (Chapter Wise, PYQ, Mock Test)
- Marking scheme configuration
- Save as Draft functionality
- Real-time total marks calculation

### 4. **Question Management**
- Add/Edit/Delete MCQ questions
- 4 options per question with correct answer selection
- Optional fields: Explanation, Difficulty, Topic, Sub-topic, Media URL
- Visual question list with quick edit/delete actions
- Bulk question creation and management
- Validation for minimum 1 question

### 5. **Test Preview & Publishing**
- Complete test overview before publishing
- Schedule publishing or publish immediately
- Configure test availability duration
- Edit test details or questions before publishing
- Success notification and redirect to dashboard

## 🛠️ Technical Stack

- **Frontend Framework**: React 19.2.6
- **Language**: TypeScript
- **Build Tool**: Vite 8.0.12
- **State Management**: Zustand 5.0.14
- **Form Management**: React Hook Form 7.76.1
- **Validation**: Zod 4.4.3
- **HTTP Client**: Axios 1.16.1
- **Routing**: React Router DOM 7.16.0
- **Styling**: Tailwind CSS 4.3.0
- **UI Notifications**: React Hot Toast 2.6.0
- **Linting**: ESLint 10.3.0

## 📦 Project Structure

```
src/
├── api/                    # API service modules
│   ├── axios.ts           # Axios instance with interceptors
│   ├── auth.api.ts        # Authentication endpoints
│   ├── test.api.ts        # Test CRUD endpoints
│   └── question.api.ts    # Question management endpoints
├── components/             # Reusable components
│   ├── layout/
│   │   ├── Shell.tsx      # Main app layout wrapper
│   │   ├── Header.tsx     # Top navigation header
│   │   ├── Sidebar.tsx    # Side navigation
│   │   └── ProtectedRoute.tsx  # Route protection
│   └── ui/
│       ├── Button.tsx     # Reusable button
│       ├── Card.tsx       # Reusable card
│       └── Input.tsx      # Reusable input
├── pages/                  # Page components
│   ├── login/             # Login page
│   ├── Dashboard/         # Tests list dashboard
│   ├── CreateTest/        # Test creation form
│   ├── QuestionCreation/  # Question addition
│   ├── PublishTest/       # Test preview & publish
│   └── EditTest/          # Test editing
├── services/              # Business logic
│   └── test.services.ts   # Test-related services
├── store/                 # State management (Zustand)
│   ├── authStore.ts       # Auth state
│   └── testStore.ts       # Test form state
├── types/                 # TypeScript interfaces
│   ├── auth.types.ts      # Auth types
│   ├── test.type.ts       # Test types
│   └── question.types.ts  # Question types
└── routes/                # Router configuration
    └── AppRoutes.tsx      # Route definitions
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- Backend API running at: `https://admin-moderator-backend-staging.up.railway.app/api`

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
# Create .env.local file (optional, API base URL is configured)
```

### Development

```bash
# Start development server
npm run dev

# Server runs on http://localhost:5175 (or next available port)
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔐 API Integration

### Authentication Flow
1. User logs in with credentials
2. Backend returns JWT token
3. Token stored in localStorage
4. Axios interceptor automatically adds token to all requests
5. Token persists across browser sessions

### Available Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/login` | User authentication |
| GET | `/subjects` | Fetch all subjects |
| GET | `/topics/subject/:id` | Fetch topics by subject |
| GET | `/sub-topics/topic/:id` | Fetch sub-topics by topic |
| GET | `/tests` | Fetch all tests |
| GET | `/tests/:id` | Fetch specific test |
| POST | `/tests` | Create new test |
| PUT | `/tests/:id` | Update test |
| DELETE | `/tests/:id` | Delete test |
| POST | `/questions/bulk` | Create multiple questions |
| POST | `/questions/fetchBulk` | Fetch multiple questions |

## 📋 Key Components & Their Responsibilities

### Pages

#### Login Page (`src/pages/login/login.tsx`)
- User authentication form
- Form validation with Zod
- Error handling and feedback
- Redirect on successful login

#### Dashboard (`src/pages/Dashboard/Dashboard.tsx`)
- List all tests with status badges
- Search/filter functionality
- Quick actions (Edit, Questions, Delete)
- Summary statistics

#### CreateTest (`src/pages/CreateTest/CreateTest.tsx`)
- Multi-field form for test configuration
- Dynamic dropdown loading
- Real-time calculation of total marks
- Save as draft

#### QuestionCreation (`src/pages/QuestionCreation/QuestionCreation.tsx`)
- Inline question form
- Add/Edit/Delete questions
- Visual question list with edit buttons
- Bulk creation via API

#### PublishTest (`src/pages/PublishTest/PunlishTest.tsx`)
- Test preview with all questions
- Publishing options (Now/Schedule)
- Availability duration configuration
- Final confirmation

#### EditTest (`src/pages/EditTest/EditTest.tsx`)
- Edit existing test details
- Update marking scheme
- Navigate back to questions

### Stores

#### authStore (Zustand)
- Manages user authentication state
- Token persistence in localStorage
- Login/Logout actions

#### testStore (Zustand)
- Manages test creation state
- Stores questions during creation
- Add/Update/Remove question actions
- Clear test on publish

## 🎨 UI/UX Design Features

- **Responsive Design**: Mobile-first approach using Tailwind CSS
- **Consistent Layout**: Shell component provides unified header/sidebar
- **Form Validation**: Real-time validation with error messages
- **Toast Notifications**: User feedback for all actions
- **Accessibility**: Semantic HTML, proper labels, keyboard navigation
- **Status Badges**: Visual indicators for test status
- **Loading States**: Disabled buttons and loading messages

## 🔄 Data Flow

```
Login → Store Token → Dashboard → Create Test → Add Questions → Preview → Publish → Dashboard
```

1. **Login**: Authentication endpoint validates credentials
2. **Dashboard**: Fetch and display all tests
3. **Create Test**: Save test configuration
4. **Add Questions**: Save questions in local store
5. **Preview**: Display all test details
6. **Publish**: Update test status to "live"

## ⚙️ Configuration

### Environment Variables
```
VITE_API_BASE_URL=https://admin-moderator-backend-staging.up.railway.app/api
```

### API Base URL Logic
- Development: Uses `/api` (configure proxy in vite.config.ts)
- Production: Uses `VITE_API_BASE_URL` from environment or default

## 🧪 Testing Credentials

```
Username: vedant-admin
Password: vedant123
```

## 📝 Form Validation Rules

### Login Form
- userId: Required, minimum 1 character
- password: Required, minimum 1 character

### Test Creation
- Test Name: Required
- Subject: Required
- Topics: At least one required
- Duration: Required, positive number
- Marking Scheme: Required numbers
- Total Questions: Required, positive number

### Question Form
- Question: Required, minimum 1 character
- Options (1-4): All required, minimum 1 character each
- Correct Option: Required selection
- Difficulty: Required (defaults to "easy")

## 🚢 Deployment

### Build Output
- `dist/index.html` - Main HTML file
- `dist/assets/` - Bundled JS and CSS files
- `dist/assets/hero*.png` - Image assets

### Deployment Platforms
The app can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- Traditional hosting (Apache, Nginx)
- Docker containers

### Pre-deployment Checklist
- [ ] Environment variables configured
- [ ] API endpoint verified
- [ ] Production build tested (`npm run build && npm run preview`)
- [ ] Responsive design verified on mobile devices
- [ ] Login credentials verified
- [ ] All CRUD operations tested

## 🐛 Troubleshooting

### Common Issues

**API Requests Failing**
- Check if backend is running and accessible
- Verify token is being sent in headers
- Check browser console for CORS errors

**Form Not Submitting**
- Verify all required fields are filled
- Check validation error messages
- Look for network errors in console

**Topics/Sub-topics Not Loading**
- Ensure subject is selected first
- Check API response in network tab
- Verify backend has data for selected subject

## 📖 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow React hooks best practices
- Use Zustand for state management
- Implement error boundaries
- Add loading states to async operations

### Component Structure
```tsx
// Import statements
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

// Component
export default function ComponentName() {
  // Hooks
  const [state, setState] = useState();
  
  // Effects
  useEffect(() => {
    // Logic
  }, []);
  
  // Handlers
  const handleEvent = () => {};
  
  // Render
  return <div></div>;
}
```

## 🔒 Security Considerations

- JWT tokens stored in localStorage (consider using httpOnly cookies for production)
- Axios interceptor handles token attachment
- Protected routes redirect unauthorized users
- Form validation on client and server
- No sensitive data in localStorage except token
- API calls use HTTPS in production

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Review network tab for failed requests

## 📄 License

This project is part of the Preproute Frontend Developer evaluation task.
