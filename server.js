const http = require('http');
const url = require('url');
const fs = require('fs');

let students = []; // In-memory storage

// Helper: Send JSON response
function sendResponse(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

// Helper: Validate Email
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Helper: Parse Body
function parseBody(req, callback) {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        try {
            const parsed = JSON.parse(body);
            callback(null, parsed);
        } catch (err) {
            callback(err);
        }
    });
}

// Create Server
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // ROUTES

    // ✅ GET /students
    if (path === '/students' && method === 'GET') {
        return sendResponse(res, 200, { success: true, data: students });
    }

    // ✅ POST /students
    if (path === '/students' && method === 'POST') {
        return parseBody(req, (err, body) => {
            if (err) {
                return sendResponse(res, 400, { success: false, message: 'Invalid JSON' });
            }

            const { name, email, course, year } = body;

            // Validation
            if (!name || !email || !course || !year) {
                return sendResponse(res, 400, { success: false, message: 'All fields required' });
            }

            if (!isValidEmail(email)) {
                return sendResponse(res, 400, { success: false, message: 'Invalid email format' });
            }

            if (year < 1 || year > 4) {
                return sendResponse(res, 400, { success: false, message: 'Year must be 1-4' });
            }

            const newStudent = {
                id: Date.now().toString(),
                name,
                email,
                course,
                year
            };

            students.push(newStudent);

            return sendResponse(res, 201, { success: true, data: newStudent });
        });
    }

    // ✅ GET /students/:id
    if (path.startsWith('/students/') && method === 'GET') {
        const id = path.split('/')[2];
        const student = students.find(s => s.id === id);

        if (!student) {
            return sendResponse(res, 404, { success: false, message: 'Student not found' });
        }

        return sendResponse(res, 200, { success: true, data: student });
    }

    // ✅ PUT /students/:id
    if (path.startsWith('/students/') && method === 'PUT') {
        const id = path.split('/')[2];

        return parseBody(req, (err, body) => {
            if (err) {
                return sendResponse(res, 400, { success: false, message: 'Invalid JSON' });
            }

            const index = students.findIndex(s => s.id === id);

            if (index === -1) {
                return sendResponse(res, 404, { success: false, message: 'Student not found' });
            }

            const { name, email, course, year } = body;

            if (!name || !email || !course || !year) {
                return sendResponse(res, 400, { success: false, message: 'All fields required' });
            }

            if (!isValidEmail(email)) {
                return sendResponse(res, 400, { success: false, message: 'Invalid email' });
            }

            if (year < 1 || year > 4) {
                return sendResponse(res, 400, { success: false, message: 'Year must be 1-4' });
            }

            students[index] = { id, name, email, course, year };

            return sendResponse(res, 200, { success: true, data: students[index] });
        });
    }

    // ✅ DELETE /students/:id
    if (path.startsWith('/students/') && method === 'DELETE') {
        const id = path.split('/')[2];

        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return sendResponse(res, 404, { success: false, message: 'Student not found' });
        }

        const deleted = students.splice(index, 1);

        return sendResponse(res, 200, { success: true, data: deleted[0] });
    }

    // ❌ Invalid Route
    sendResponse(res, 404, { success: false, message: 'Route not found' });
});

// Start Server
server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});