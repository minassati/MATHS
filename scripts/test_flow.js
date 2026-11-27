const http = require('http');
const querystring = require('querystring');

const postData = querystring.stringify({
  'email': 'admin@minassati.com',
  'password': 'admin'
});

const loginOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(loginOptions, (res) => {
  console.log(`LOGIN STATUS: ${res.statusCode}`);
  const setCookie = res.headers['set-cookie'];
  console.log(`LOGIN COOKIE: ${setCookie}`);
  
  if (setCookie && setCookie.length > 0) {
    const rawCookie = setCookie[0].split(';')[0];
    
    const adminOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/admin',
      method: 'GET',
      headers: {
        'Cookie': rawCookie
      }
    };
    
    const adminReq = http.request(adminOptions, (adminRes) => {
      console.log(`ADMIN STATUS: ${adminRes.statusCode}`);
      console.log(`ADMIN HEADERS: ${JSON.stringify(adminRes.headers)}`);
      adminRes.on('data', () => {});
    });
    adminReq.end();
  }
});

req.write(postData);
req.end();
