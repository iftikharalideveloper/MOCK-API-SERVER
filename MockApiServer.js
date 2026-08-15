// ============================================
// 1. Configuration & Setup
// ============================================

const http = require('http');
const url = require('url');
const fs = require('fs');

// ============================================
// 2. In-Memory Database (using closure for privacy)
// ============================================

function createDatabase() {
    // 🔹 Private data (closure)
    let users = [
        { id: 1, name: "Ali", email: "ali@email.com", age: 25 },
        { id: 2, name: "Sara", email: "sara@email.com", age: 22 },
        { id: 3, name: "Ahmed", email: "ahmed@email.com", age: 30 }
    ];
    let nextId = 4;
    
    // 🔹 Public methods (closure exposes these)
    return {
        // GET all users
        getUsers: () => {
            return new Promise((resolve) => {
                setTimeout(() => resolve([...users]), 100); // Simulate delay
            });
        },
        
        // GET user by ID
        getUserById: (id) => {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const user = users.find(u => u.id === id);
                    if (user) {
                        resolve({ ...user });
                    } else {
                        reject(new Error(`User with ID ${id} not found`));
                    }
                }, 100);
            });
        },
        
        // POST new user
        createUser: (userData) => {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    // Validate
                    if (!userData.name || !userData.email) {
                        reject(new Error("Name and email are required"));
                        return;
                    }
                    
                    const newUser = {
                        id: nextId++,
                        name: userData.name,
                        email: userData.email,
                        age: userData.age || 18
                    };
                    
                    users.push(newUser);
                    resolve({ ...newUser });
                }, 150);
            });
        },
        
        // PUT update user
        updateUser: (id, userData) => {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const index = users.findIndex(u => u.id === id);
                    if (index === -1) {
                        reject(new Error(`User with ID ${id} not found`));
                        return;
                    }
                    
                    users[index] = {
                        ...users[index],
                        name: userData.name || users[index].name,
                        email: userData.email || users[index].email,
                        age: userData.age || users[index].age
                    };
                    
                    resolve({ ...users[index] });
                }, 150);
            });
        },
        
        // DELETE user
        deleteUser: (id) => {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const index = users.findIndex(u => u.id === id);
                    if (index === -1) {
                        reject(new Error(`User with ID ${id} not found`));
                        return;
                    }
                    
                    const deleted = users.splice(index, 1);
                    resolve({ ...deleted[0] });
                }, 100);
            });
        },
        
        // Get database stats (extra)
        getStats: () => {
            return {
                totalUsers: users.length,
                users: users.map(u => ({ id: u.id, name: u.name }))
            };
        }
    };
}

// ============================================
// 3. Create Database Instance
// ============================================

const db = createDatabase();

// ============================================
// 4. Request Handler with Closures + Error Handling
// ============================================

function createRequestHandler() {
    // 🔹 Closure: request count
    let requestCount = 0;
    
    // 🔹 Helper: Send JSON response
    function sendJSON(res, statusCode, data) {
        res.writeHead(statusCode, {
            'Content-Type': 'application/json',
            'X-Request-Count': requestCount
        });
        res.end(JSON.stringify(data, null, 2));
    }
    
    // 🔹 Helper: Send error response
    function sendError(res, statusCode, message) {
        sendJSON(res, statusCode, {
            error: true,
            message: message,
            timestamp: new Date().toISOString()
        });
    }
    
    // 🔹 Main handler (returns a function)
    return async function handler(req, res) {
        requestCount++;
        
        // Parse URL
        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname;
        const method = req.method;
        const query = parsedUrl.query;
        
        // Log request (closure access)
        console.log(`📡 [${requestCount}] ${method} ${path}`);
        
        try {
            // ============================================
            // Route: GET /users
            // ============================================
            if (path === '/users' && method === 'GET') {
                const users = await db.getUsers();
                sendJSON(res, 200, {
                    success: true,
                    count: users.length,
                    data: users
                });
            }
            
            // ============================================
            // Route: GET /users/:id
            // ============================================
            else if (path.startsWith('/users/') && method === 'GET') {
                const id = parseInt(path.split('/')[2]);
                if (isNaN(id)) {
                    sendError(res, 400, 'Invalid user ID');
                    return;
                }
                
                try {
                    const user = await db.getUserById(id);
                    sendJSON(res, 200, {
                        success: true,
                        data: user
                    });
                } catch (error) {
                    sendError(res, 404, error.message);
                }
            }
            
            // ============================================
            // Route: POST /users
            // ============================================
            else if (path === '/users' && method === 'POST') {
                let body = '';
                req.on('data', chunk => body += chunk);
                req.on('end', async () => {
                    try {
                        const userData = JSON.parse(body);
                        const newUser = await db.createUser(userData);
                        sendJSON(res, 201, {
                            success: true,
                            data: newUser
                        });
                    } catch (error) {
                        if (error instanceof SyntaxError) {
                            sendError(res, 400, 'Invalid JSON');
                        } else {
                            sendError(res, 400, error.message);
                        }
                    }
                });
            }
            
            // ============================================
            // Route: PUT /users/:id
            // ============================================
            else if (path.startsWith('/users/') && method === 'PUT') {
                const id = parseInt(path.split('/')[2]);
                if (isNaN(id)) {
                    sendError(res, 400, 'Invalid user ID');
                    return;
                }
                
                let body = '';
                req.on('data', chunk => body += chunk);
                req.on('end', async () => {
                    try {
                        const userData = JSON.parse(body);
                        const updatedUser = await db.updateUser(id, userData);
                        sendJSON(res, 200, {
                            success: true,
                            data: updatedUser
                        });
                    } catch (error) {
                        if (error instanceof SyntaxError) {
                            sendError(res, 400, 'Invalid JSON');
                        } else {
                            sendError(res, 404, error.message);
                        }
                    }
                });
            }
            
            // ============================================
            // Route: DELETE /users/:id
            // ============================================
            else if (path.startsWith('/users/') && method === 'DELETE') {
                const id = parseInt(path.split('/')[2]);
                if (isNaN(id)) {
                    sendError(res, 400, 'Invalid user ID');
                    return;
                }
                
                try {
                    const deletedUser = await db.deleteUser(id);
                    sendJSON(res, 200, {
                        success: true,
                        data: deletedUser,
                        message: `User ${deletedUser.name} deleted`
                    });
                } catch (error) {
                    sendError(res, 404, error.message);
                }
            }
            
            // ============================================
            // Route: GET /stats
            // ============================================
            else if (path === '/stats' && method === 'GET') {
                const stats = db.getStats();
                sendJSON(res, 200, {
                    success: true,
                    data: stats,
                    requests: requestCount
                });
            }
            
            // ============================================
            // 404 - Not Found
            // ============================================
            else {
                sendError(res, 404, `Route ${method} ${path} not found`);
            }
            
        } catch (error) {
            // 🔹 Global error handler (unexpected errors)
            console.error('🔥 Unhandled error:', error);
            sendError(res, 500, 'Internal server error');
        }
    };
}

// ============================================
// 5. Create Server
// ============================================

const handler = createRequestHandler(); // Closure created

const server = http.createServer(handler);

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Mock API Server running on http://localhost:${PORT}`);
    console.log(`📋 Available endpoints:`);
    console.log(`   GET    /users        - Get all users`);
    console.log(`   GET    /users/:id    - Get user by ID`);
    console.log(`   POST   /users        - Create new user`);
    console.log(`   PUT    /users/:id    - Update user`);
    console.log(`   DELETE /users/:id    - Delete user`);
    console.log(`   GET    /stats        - Server stats`);
});

// ============================================
// 6. Graceful Shutdown (Event Loop)
// ============================================

process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});