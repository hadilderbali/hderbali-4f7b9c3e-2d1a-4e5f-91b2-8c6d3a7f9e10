# 🧪 Testing Instructions

## ✅ Current Status

- **Backend**: ✅ Running on http://localhost:3000
- **Frontend**: ⏳ Starting on http://localhost:4200

## 🚀 How to Test

### Step 1: Open Browser
Navigate to: **http://localhost:4200**

### Step 2: Test Login

Try logging in with these credentials:

#### Test as ADMIN:
- **Email**: `admin@test.com`
- **Password**: `password123`
- **Expected**: Should see tasks dashboard with Create/Edit/Delete buttons

#### Test as VIEWER:
- **Email**: `viewer@test.com`
- **Password**: `password123`
- **Expected**: Should see tasks dashboard but NO Create/Edit/Delete buttons

#### Test as OWNER:
- **Email**: `owner@test.com`
- **Password**: `password123`
- **Expected**: Should see tasks dashboard with Create/Edit/Delete buttons

### Step 3: Test Task Operations (as ADMIN/OWNER)

1. **Create Task**:
   - Click "+ Create Task" button
   - Fill in form (Title, Category, Status required)
   - Click "Create"
   - ✅ Should see new task appear

2. **Edit Task**:
   - Click "Edit" on any task
   - Modify fields
   - Click "Update"
   - ✅ Should see task updated

3. **Delete Task**:
   - Click "Delete" on any task
   - Confirm deletion
   - ✅ Task should be removed

### Step 4: Test RBAC (as VIEWER)

1. Login as `viewer@test.com`
2. ✅ Should see tasks list
3. ❌ Should NOT see "Create Task" button
4. ❌ Should NOT see "Edit" or "Delete" buttons on tasks
5. ✅ Can only view tasks (read-only access)

### Step 5: Test Security

1. **Without Login**:
   - Try accessing http://localhost:4200/tasks directly
   - ✅ Should redirect to login page

2. **Token Expiration**:
   - Wait 1 hour (or modify token expiration in backend)
   - Try to access tasks
   - ✅ Should redirect to login

3. **Invalid Credentials**:
   - Try wrong email/password
   - ✅ Should show error message

## 🐛 Troubleshooting

### Frontend won't load
- Check if port 4200 is available
- Wait for compilation to finish (first time takes longer)
- Check terminal for errors

### Can't login
- Verify backend is running on port 3000
- Check browser console for errors (F12)
- Verify credentials are correct

### Tasks not loading
- Check browser console (F12) for API errors
- Verify JWT token is in localStorage (F12 > Application > Local Storage)
- Check Network tab to see if requests are being made

### CORS errors
- Backend has CORS enabled, should work
- If errors persist, check backend logs

## 📋 What to Verify

✅ **Authentication**:
- [ ] Login works
- [ ] Token stored in localStorage
- [ ] Redirect to /tasks after login
- [ ] Cannot access /tasks without login

✅ **Task Management**:
- [ ] Can view tasks
- [ ] Can create task (ADMIN/OWNER)
- [ ] Can edit task (ADMIN/OWNER)
- [ ] Can delete task (ADMIN/OWNER)

✅ **RBAC**:
- [ ] VIEWER cannot see create/edit/delete buttons
- [ ] ADMIN can see all buttons
- [ ] OWNER can see all buttons

✅ **UI/UX**:
- [ ] Responsive design works
- [ ] Status badges show correctly
- [ ] Modal dialogs work
- [ ] Error messages display
- [ ] Loading states show

## 🎯 Expected Results

### ADMIN/OWNER Dashboard:
- Header with "Task Management Dashboard" and role
- "Create Task" button visible
- Tasks displayed in grid
- Each task has "Edit" and "Delete" buttons

### VIEWER Dashboard:
- Header with "Task Management Dashboard" and role
- NO "Create Task" button
- Tasks displayed in grid
- NO "Edit" or "Delete" buttons on tasks

## 📝 Notes

- First compilation may take 1-2 minutes
- Hot reload is enabled - changes will auto-refresh
- Check browser console (F12) for any errors
- All API calls should include JWT token automatically

---

**Ready to test!** Open http://localhost:4200 and start testing! 🚀



