# API Testing Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm run start:dev
   ```

3. **Wait for seeding to complete** - You should see:
   ```
   ✅ Created organization: Main Org
   ✅ Created user: owner@test.com (OWNER)
   ✅ Created user: admin@test.com (ADMIN)
   ✅ Created user: viewer@test.com (VIEWER)
   ```

4. **Test the API** using one of these methods:

---

## Method 1: Using VS Code REST Client Extension

1. Install the **REST Client** extension in VS Code
2. Open `test-api.http` file
3. Click "Send Request" above each request

---

## Method 2: Using cURL (Command Line)

### 1. Login as ADMIN
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

**Save the token** from the response (e.g., `TOKEN="eyJhbGciOi..."`)

### 2. Create a Task (as ADMIN)
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Test Task","category":"Work","status":"Todo"}'
```

### 3. List All Tasks
```bash
curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Update a Task
```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status":"InProgress"}'
```

### 5. Test VIEWER Role (Should Fail)
```bash
# Login as VIEWER
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"viewer@test.com","password":"password123"}'

# Save VIEWER_TOKEN, then try to create task (should return 403)
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VIEWER_TOKEN" \
  -d '{"title":"Test Task","category":"Work","status":"Todo"}'
```

---

## Method 3: Using Postman

1. **Create a new Collection**: "Task Management API"

2. **Set Environment Variables:**
   - `baseUrl`: `http://localhost:3000`
   - `adminToken`: (will be set after login)
   - `viewerToken`: (will be set after login)

3. **Create Requests:**

### Login (ADMIN)
- **Method**: POST
- **URL**: `{{baseUrl}}/auth/login`
- **Body** (raw JSON):
  ```json
  {
    "email": "admin@test.com",
    "password": "password123"
  }
  ```
- **Tests** (add this to save token):
  ```javascript
  const response = pm.response.json();
  pm.environment.set("adminToken", response.access_token);
  ```

### Create Task
- **Method**: POST
- **URL**: `{{baseUrl}}/tasks`
- **Headers**: 
  - `Authorization`: `Bearer {{adminToken}}`
- **Body** (raw JSON):
  ```json
  {
    "title": "Test Task",
    "category": "Work",
    "status": "Todo"
  }
  ```

### List Tasks
- **Method**: GET
- **URL**: `{{baseUrl}}/tasks`
- **Headers**: 
  - `Authorization`: `Bearer {{adminToken}}`

### Update Task
- **Method**: PUT
- **URL**: `{{baseUrl}}/tasks/1`
- **Headers**: 
  - `Authorization`: `Bearer {{adminToken}}`
- **Body** (raw JSON):
  ```json
  {
    "status": "InProgress"
  }
  ```

### Delete Task
- **Method**: DELETE
- **URL**: `{{baseUrl}}/tasks/1`
- **Headers**: 
  - `Authorization`: `Bearer {{adminToken}}`

### Get Audit Log
- **Method**: GET
- **URL**: `{{baseUrl}}/audit-log`
- **Headers**: 
  - `Authorization`: `Bearer {{adminToken}}`

---

## Method 4: Using JavaScript/Node.js

Create a file `test-api.js`:

```javascript
const axios = require('axios');

const baseUrl = 'http://localhost:3000';

async function testAPI() {
  try {
    // 1. Login as ADMIN
    const loginResponse = await axios.post(`${baseUrl}/auth/login`, {
      email: 'admin@test.com',
      password: 'password123'
    });
    const token = loginResponse.data.access_token;
    console.log('✅ Login successful! Token:', token.substring(0, 20) + '...');

    // 2. Create a task
    const createResponse = await axios.post(
      `${baseUrl}/tasks`,
      {
        title: 'Test Task',
        category: 'Work',
        status: 'Todo'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    console.log('✅ Task created:', createResponse.data.id);

    // 3. List all tasks
    const listResponse = await axios.get(`${baseUrl}/tasks`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Tasks retrieved:', listResponse.data.length);

    // 4. Test VIEWER role (should fail)
    const viewerLogin = await axios.post(`${baseUrl}/auth/login`, {
      email: 'viewer@test.com',
      password: 'password123'
    });
    const viewerToken = viewerLogin.data.access_token;
    
    try {
      await axios.post(
        `${baseUrl}/tasks`,
        { title: 'Test', category: 'Work', status: 'Todo' },
        { headers: { Authorization: `Bearer ${viewerToken}` } }
      );
      console.log('❌ ERROR: VIEWER should not be able to create tasks!');
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('✅ VIEWER correctly blocked from creating tasks (403)');
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAPI();
```

Run with: `node test-api.js` (requires `axios`: `npm install axios`)

---

## Expected Test Results

✅ **All endpoints should work as follows:**

| Endpoint | Method | ADMIN | VIEWER | Unauthenticated |
|----------|--------|-------|--------|-----------------|
| `/auth/login` | POST | ✅ | ✅ | ✅ |
| `/tasks` | GET | ✅ | ✅ | ❌ 401 |
| `/tasks` | POST | ✅ | ❌ 403 | ❌ 401 |
| `/tasks/:id` | PUT | ✅ | ❌ 403 | ❌ 401 |
| `/tasks/:id` | DELETE | ✅ | ❌ 403 | ❌ 401 |
| `/audit-log` | GET | ✅ | ❌ 403 | ❌ 401 |

---

## Troubleshooting

**Server won't start:**
- Make sure port 3000 is not in use
- Check `npm install` completed successfully
- Check for TypeScript errors: `npm run build`

**401 Unauthorized:**
- Make sure you're sending the token in the Authorization header
- Format: `Authorization: Bearer <token>`
- Token might have expired (tokens expire in 1 hour)

**403 Forbidden:**
- This is expected for VIEWER role trying to create/update/delete
- Check you're using the correct role token

**404 Not Found:**
- Task ID might not exist
- Make sure task belongs to your organization



