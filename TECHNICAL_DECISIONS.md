# Technical Decisions & Implementation Details

## Architecture Overview

### 1. State Management - Zustand

**Decision**: Use Zustand over Redux/Context API

**Rationale**:
- Minimal boilerplate compared to Redux
- Better performance than Context API for this use case
- Easy to integrate with React hooks
- Smaller bundle size
- Simpler API for managing auth and test creation state

**Implementation**:
- `authStore.ts`: Manages JWT token and user data
- `testStore.ts`: Manages test creation form state and questions

**Alternative Considered**: Context API
- Rejected due to complexity of managing nested state
- Redux was overkill for this application's scope

---

### 2. Form Management - React Hook Form

**Decision**: Use React Hook Form over Formik or manual state

**Rationale**:
- Minimal re-renders with field-level validation
- Excellent TypeScript support
- Smaller bundle size (~8kb vs ~40kb for Formik)
- Better performance on complex forms
- Seamless integration with Zod validation

**Implementation**:
- `useForm` hook from react-hook-form
- `zodResolver` for schema validation
- Registered fields for input binding

**Features Used**:
- Custom form submission handlers
- Error message display
- Form state tracking
- Reset functionality for editing

---

### 3. Validation - Zod

**Decision**: Use Zod for schema validation

**Rationale**:
- TypeScript-first validation
- Type-safe schema definitions
- Better error messages
- Runtime type checking
- Excellent React Hook Form integration

**Validation Schemas**:
- `login.schema.ts`: Login credentials validation
- `createTest.schema.ts`: Test configuration validation
- `question.schema.ts`: MCQ question validation
- `publish.schema.ts`: Publishing options validation

**Alternative Considered**: Yup
- Both are viable, but Zod has better TS integration and smaller bundle

---

### 4. Routing - React Router v7

**Decision**: Use React Router DOM for client-side routing

**Rationale**:
- Industry standard for React SPAs
- Built-in route protection capabilities
- Dynamic route parameters support
- Nested routing for complex flows

**Route Structure**:
```
/                           → Login
/dashboard                  → Protected: Test List
/tests/create              → Protected: Create Test
/tests/:id/questions       → Protected: Add Questions
/tests/:id/publish         → Protected: Preview & Publish
/tests/:id/edit            → Protected: Edit Test
```

**Protected Routes**:
- Implemented via `ProtectedRoute` wrapper component
- Checks for token in Zustand store
- Redirects to login if unauthorized

---

### 5. HTTP Client - Axios

**Decision**: Use Axios over Fetch API

**Rationale**:
- Built-in request/response interceptors
- Automatic token attachment
- Better error handling
- Request cancellation support
- Timeout configuration

**Interceptor Implementation**:
- Automatically adds Authorization header with JWT token
- Uses localStorage for token persistence
- Enables seamless API integration

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

### 6. Styling - Tailwind CSS

**Decision**: Use Tailwind CSS for styling

**Rationale**:
- Utility-first approach enables rapid development
- Consistent design system
- Smaller final CSS bundle with PurgeCSS
- Built-in responsive design utilities
- Better maintainability

**Features Used**:
- Responsive grid layouts
- Flexbox utilities
- Color utilities
- Spacing utilities
- Hover/focus states
- Border and shadow utilities

---

### 7. Build Tool - Vite

**Decision**: Use Vite over Webpack/Create React App

**Rationale**:
- Significantly faster development server (HMR ~300ms vs Webpack ~3000ms)
- Faster production builds
- Modern ES modules support
- Better TypeScript support
- Smaller configuration files

**Build Configuration**:
- Production: Optimized bundle with code splitting
- Development: Fast HMR for rapid iteration

---

## Data Flow Architecture

### Authentication Flow

```
1. User enters credentials → Login component
2. Sends POST request → /auth/login endpoint
3. Backend validates → Returns JWT token
4. Component receives response
5. Calls useAuthStore.login(token, user)
6. Stores in localStorage + Zustand state
7. Redirects to /dashboard
```

### Test Creation Flow

```
1. User navigates to /tests/create
2. Form loads with subjects from API
3. User selects subject → Topics load dynamically
4. User selects topics → Sub-topics load dynamically
5. User completes form → Clicks "Next"
6. Test created via API → Stored in testStore
7. Redirects to /tests/:id/questions
```

### Question Management Flow

```
1. User on question creation page
2. Fills question form
3. Clicks "Add Question" → Stored in testStore (in-memory)
4. Can edit/delete from list
5. Clicks "Next" → Bulk create API call
6. All questions sent to backend
7. Test updated with question IDs
8. Redirects to /tests/:id/publish
```

### Test Publishing Flow

```
1. User on publish preview page
2. Configures publishing options
3. Clicks "Confirm" → API call to update test
4. Status changed to "live"
5. Test cleared from testStore
6. Redirects to /dashboard
```

---

## Key Implementation Decisions

### 1. Local Question Storage During Creation

**Decision**: Store questions in Zustand store during creation, not on backend

**Rationale**:
- Allows user to edit/delete before committing
- Reduces API calls
- Better UX (can preview all questions before saving)
- Easier to implement "Add Another Question" flow

**Implementation**:
- Questions stored in `testStore.questions` array
- Bulk created via API when moving to publish
- Cleared from store after successful publish

---

### 2. Dynamic Subject/Topic/Sub-topic Loading

**Decision**: Load topics only after subject selection, sub-topics after topic selection

**Rationale**:
- Reduces initial API calls
- Better performance and UX
- Only shows relevant options
- Prevents invalid combinations

**Implementation**:
- useEffect watchers for select changes
- Conditional API calls
- State updates trigger cascading loads

---

### 3. Protected Routes with Zustand

**Decision**: Use Zustand store for auth state in route protection

**Rationale**:
- Simple and performant
- No prop drilling needed
- Token persists across page refreshes
- Easier than Context API

**Implementation**:
```tsx
export default function ProtectedRoute({ children }) {
  const token = useAuthStore(state => state.token);
  if (!token) return <Navigate to="/" replace />;
  return children;
}
```

---

### 4. Type Safety with TypeScript

**Decision**: Strict TypeScript usage throughout

**Rationale**:
- Catches errors at compile time
- Better IDE support and autocomplete
- Self-documenting code
- Easier refactoring

**Types Defined**:
- `auth.types.ts`: Authentication interfaces
- `test.type.ts`: Test and subject/topic interfaces
- `question.types.ts`: Question interfaces
- Service return types in API calls

---

### 5. Error Handling Strategy

**Decision**: Use React Hot Toast for user feedback

**Rationale**:
- Non-intrusive notifications
- User doesn't need to close alerts
- Auto-dismiss after timeout
- Consistent UX across app

**Error Patterns**:
```tsx
try {
  // API call
} catch (error) {
  toast.error("User-friendly error message");
}
```

---

### 6. Code Organization by Feature

**Decision**: Organize files by feature/page rather than by type

**Rationale**:
- Easier to locate related code
- Better scalability as app grows
- Cleaner component colocation

**Structure**:
```
pages/
├── CreateTest/
│   ├── CreateTest.tsx    (Component)
│   └── createTest.schema.ts (Validation)
├── QuestionCreation/
│   ├── QuestionCreation.tsx
│   └── question.schema.ts
```

---

## Performance Optimizations

### 1. Memoization

**Applied to**:
- TestSummary component (reusable in multiple pages)
- useMemo for filtered tests in Dashboard

**Rationale**:
- Prevents unnecessary re-renders
- Improves performance with large datasets

### 2. Code Splitting

**Vite automatically**:
- Splits vendor code
- Creates separate chunks for routes
- Optimizes initial load time

### 3. Image Optimization

**Hero image**:
- Included in assets
- Optimized size (~13KB)
- Responsive display

---

## Security Considerations

### 1. Token Storage

**Current**: localStorage
**Why**: Simple for this evaluation
**Production Notes**: Consider httpOnly cookies for better security

### 2. HTTPS-only in Production

**Implementation**:
- Backend API uses HTTPS
- All requests encrypted
- Token transmitted securely

### 3. No Sensitive Data in State

**Rules**:
- Only JWT token stored
- User info is read-only
- No passwords in state
- API keys not exposed in frontend

---

## Testing Approach

### Manual Testing Scenarios

1. **Authentication**
   - Login with valid credentials
   - Login with invalid credentials
   - Token persistence on page refresh
   - Logout and redirect

2. **Test Creation**
   - Create test with all required fields
   - Subject/topic/sub-topic loading
   - Total marks auto-calculation
   - Form validation

3. **Question Management**
   - Add multiple questions
   - Edit existing question
   - Delete question
   - Bulk creation success

4. **Publishing**
   - Preview all questions
   - Publish test successfully
   - Return to dashboard
   - Test status updates

---

## Future Enhancements

### Potential Improvements

1. **Caching**
   - Cache subjects/topics/sub-topics
   - Reduce API calls
   - Offline mode support

2. **Batch Operations**
   - Bulk import questions (CSV)
   - Bulk edit questions
   - Bulk delete functionality

3. **Advanced Features**
   - Question bank
   - Question templates
   - Test analytics
   - Student responses
   - Detailed reports

4. **UI/UX Improvements**
   - Drag-and-drop question reordering
   - Rich text editor for questions
   - Image/media support in questions
   - Dark mode

5. **Performance**
   - Virtual scrolling for large lists
   - Service worker for offline support
   - Image lazy loading
   - Code splitting by route

---

## Browser Compatibility

**Supported**:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Not Supported**:
- Internet Explorer
- Older mobile browsers

**Polyfills**: None required (modern ES2020 syntax)

---

## Deployment Checklist

- [x] Code builds without errors
- [x] TypeScript compilation successful
- [x] All routes working
- [x] API integration tested
- [x] Form validation working
- [x] Responsive design verified
- [x] Error handling implemented
- [x] Documentation complete
- [ ] Backend API verified running
- [ ] Environment variables configured
- [ ] CORS configured correctly
- [ ] Production domain ready

---

## Conclusion

This implementation prioritizes:
1. **Developer Experience**: Easy to understand and modify
2. **User Experience**: Responsive, fast, intuitive
3. **Code Quality**: TypeScript, validation, error handling
4. **Performance**: Optimized builds, minimal re-renders
5. **Maintainability**: Clear structure, well-documented

The chosen tech stack is production-ready and scalable for future enhancements.
