# MOCK-API-SERVER
Buit Mock Api Server in Advance JavaScript.

## Features:
REST API endpoints (GET, POST, PUT, DELETE)

In-memory database (array of objects)

Error handling (404, 400, 500)

Async/await with Promises

Middleware (logging, error handling)

Closures for data privacy

## Test with below curl Commands
curl http://localhost:3000/users
curl http://localhost:3000/users/1
### Post new user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Fatima","email":"fatima@email.com","age":28}'
  ### PUT update user
  curl -X PUT http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Ali Khan","age":26}'
  ### Delete use
  curl -X DELETE http://localhost:3000/users/2


## Expected outcomes
🚀 Mock API Server running on http://localhost:3000
📋 Available endpoints:
   GET    /users        - Get all users
   GET    /users/:id    - Get user by ID
   POST   /users        - Create new user
   PUT    /users/:id    - Update user
   DELETE /users/:id    - Delete user
   GET    /stats        - Server stats

📡 [1] GET /users
📡 [2] GET /users/1
📡 [3] POST /users
📡 [4] PUT /users/1
📡 [5] DELETE /users/2
📡 [6] GET /stats
