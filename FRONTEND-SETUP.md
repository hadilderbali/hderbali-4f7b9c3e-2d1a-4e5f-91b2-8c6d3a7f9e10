# Frontend Setup Guide

## ✅ What's Been Created

The Angular 19 frontend has been set up in an NX monorepo structure:

```
apps/dashboard/
├── src/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── auth.service.ts          # Authentication service
│   │   │   ├── auth.guard.ts            # Route protection guard
│   │   │   └── login/
│   │   │       └── login.component.ts   # Login page
│   │   ├── tasks/
│   │   │   ├── tasks.component.ts       # Main tasks dashboard
│   │   │   ├── task.service.ts          # Task API service
│   │   │   └── task.model.ts            # Task interfaces
│   │   ├── core/
│   │   │   └── jwt.interceptor.ts       # JWT token interceptor
│   │   ├── app.component.ts             # Root component
│   │   └── app.routes.ts                # Routing configuration
│   ├── environments/
│   │   └── environment.ts               # API URL configuration
│   ├── styles.css                       # TailwindCSS styles
│   ├── index.html                       # Entry HTML
│   └── main.ts                          # Bootstrap file
├── tailwind.config.js                   # TailwindCSS configuration
├── postcss.config.js                    # PostCSS configuration
├── tsconfig.json                        # TypeScript config
└── project.json                         # NX project configuration
```

## 🚀 Running the Frontend

### Prerequisites

1. **Backend must be running** on `http://localhost:3000`
2. **Node.js** installed (v18+)

### Steps

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start the frontend**:
   ```bash
   npm run serve:frontend
   # OR
   nx serve dashboard
   ```

3. **Open browser**:
   Navigate to `http://localhost:4200`

4. **Login** with test credentials:
   - Email: `admin@test.com` / Password: `password123`
   - Email: `owner@test.com` / Password: `password123`
   - Email: `viewer@test.com` / Password: `password123`

## 📋 Features Implemented

### ✅ Authentication
- [x] Login page with email/password
- [x] JWT token storage in localStorage
- [x] Automatic token attachment to API requests
- [x] Route protection with AuthGuard
- [x] Auto-redirect to login on 401 errors

### ✅ Task Management
- [x] View all tasks (all roles)
- [x] Create task (OWNER, ADMIN only)
- [x] Edit task (OWNER, ADMIN only)
- [x] Delete task (OWNER, ADMIN only)
- [x] RBAC-aware UI (buttons hidden for VIEWER)

### ✅ UI/UX
- [x] Responsive design (mobile + desktop)
- [x] TailwindCSS styling
- [x] Task status badges (Todo, In Progress, Done)
- [x] Modal for create/edit
- [x] Error and success messages

## 🔐 Security Features

1. **JWT Interceptor**: Automatically adds `Authorization: Bearer <token>` header
2. **Auth Guard**: Protects routes, redirects to login if not authenticated
3. **RBAC**: UI respects user roles - VIEWER cannot see create/edit/delete buttons
4. **Token Expiration**: Checks token expiration and logs out if expired
5. **401 Handling**: Automatically redirects to login on authentication errors

## 🎨 UI Features

- Clean, modern design with TailwindCSS
- Responsive grid layout for tasks
- Color-coded status badges
- Modal dialogs for create/edit
- Loading states
- Error and success notifications
- User role display in header

## 🧪 Testing Different Roles

### OWNER Role
- Can see all tasks
- Can create, edit, delete tasks
- Has full access

### ADMIN Role
- Can see all tasks
- Can create, edit, delete tasks
- Has full access (same as OWNER for tasks)

### VIEWER Role
- Can see all tasks
- **Cannot** create, edit, or delete tasks
- Create/Edit/Delete buttons are hidden

## 🐛 Troubleshooting

### Frontend won't start
- Check if port 4200 is available
- Run `npm install` again
- Check Node.js version (needs v18+)

### Can't connect to backend
- Make sure backend is running on `http://localhost:3000`
- Check `apps/dashboard/src/environments/environment.ts` has correct API URL
- Check browser console for CORS errors (backend has CORS enabled)

### Login fails
- Verify backend is running
- Check credentials match seeded users
- Check browser console for errors
- Verify JWT token is being stored in localStorage

### Tasks not loading
- Check browser console for API errors
- Verify JWT token is valid (check localStorage)
- Check if backend is returning tasks for your organization

## 📝 Next Steps (Optional Enhancements)

- [ ] Add category filtering
- [ ] Add drag & drop for task status (Angular CDK)
- [ ] Add task search/filter
- [ ] Add pagination for large task lists
- [ ] Add task detail view
- [ ] Add audit log viewer (for OWNER/ADMIN)

## 🏗️ Build for Production

```bash
npm run build:frontend
# OR
nx build dashboard
```

Output will be in `dist/apps/dashboard/`



