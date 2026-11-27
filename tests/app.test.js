const request = require('supertest');
const app = require('../app'); // Import the express app without starting the server

describe('App & Server Structure', () => {
  it('devrait retourner le code 200 sur la route principale (GET /) ou une redirection', async () => {
    const res = await request(app).get('/');
    // Souvent la racine redirige vers /login (302) ou retourne 200
    expect([200, 302]).toContain(res.statusCode);
  });

  it('devrait répondre avec 404 sur une route inexistante', async () => {
    const res = await request(app).get('/route-qui-n-existe-pas-12345');
    expect(res.statusCode).toBe(404);
  });

  afterAll(async () => {
    const knex = require('../models/database');
    if (knex && typeof knex.destroy === 'function') {
      await knex.destroy();
    }
    const db = require('../models/db');
    if (db.pool && typeof db.pool.end === 'function') {
      await new Promise(resolve => db.pool.end(resolve));
    }
  });
});

