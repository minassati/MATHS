const http = require('http');

http.get('http://localhost:3001/admin/students', {
    headers: { 'Cookie': 'connect.sid=fake' } // Wait, auth?
}, (res) => {
    // Oh, admin is protected! I can't just fetch it without auth.
});
