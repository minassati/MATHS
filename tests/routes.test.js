const request = require('supertest');
const app = require('../app');
const knex = require('../models/database');
const bcrypt = require('bcryptjs');

describe('Intégrité Globale des Liens et Vues (E2E / EJS)', () => {
    let adminCookie = '';
    let studentCookie = '';
    let testAdminId, testStudentId, testCourseId, testLessonId;

    beforeAll(async () => {
        // Nettoyage de sécurité préalable
        await knex('users').where({ email: 'admin_e2e@test.com' }).delete();
        await knex('users').where({ email: 'student_e2e@test.com' }).delete();
        
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        // --- 1. Créer compte Admin ---
        const [adminId] = await knex('users').insert({
            name: 'Admin E2E',
            email: 'admin_e2e@test.com',
            password: hashedPassword,
            role: 'admin',
            is_verified: 1
        });
        testAdminId = adminId;
        
        // --- 2. Créer compte Student ---
        const [studentId] = await knex('users').insert({
            name: 'Student E2E',
            email: 'student_e2e@test.com',
            password: hashedPassword,
            role: 'student',
            is_verified: 1
        });
        testStudentId = studentId;
        
        // --- 3. Créer un Cours et une Leçon factices ---
        const [courseId] = await knex('courses').insert({
            title: 'Course E2E',
            level: '1AS'
        });
        testCourseId = courseId;
        
        const [lessonId] = await knex('lessons').insert({
            course_id: testCourseId,
            title: 'Lesson E2E'
        });
        testLessonId = lessonId;
        
        // --- 4. Obtenir les Cookies de Session ---
        const resAdmin = await request(app).post('/login').send({ email: 'admin_e2e@test.com', password: 'password123' });
        adminCookie = resAdmin.headers['set-cookie'];
        
        const resStudent = await request(app).post('/login').send({ email: 'student_e2e@test.com', password: 'password123' });
        studentCookie = resStudent.headers['set-cookie'];
    });

    // ==========================================
    // TESTS DES ROUTES ADMINISTRATEUR
    // ==========================================
    describe('Panel Administrateur', () => {
        const adminUrls = [
            '/admin',
            '/admin/courses',
            '/admin/payments',
            '/admin/students',
            '/admin/lives',
            '/admin/announcements'
        ];

        adminUrls.forEach(url => {
            it(`Route statique: ${url} devrait charger sans erreur 500 (Vue EJS valide)`, async () => {
                const res = await request(app).get(url).set('Cookie', adminCookie);
                if (url === '/admin/students' && res.status !== 200) console.log('STUDENTS ERROR:', res.status, res.text.substring(0, 500));
                if (url === '/admin/students' && res.status === 500) require('fs').writeFileSync('E:/maths-boulakroune/scratch/jest_500_error.txt', res.text);
                expect(res.status).not.toBe(500);
                expect(res.status).not.toBe(404);
            });
        });

        it(`Route dynamique: /admin/course/:id/add-lesson devrait charger sans erreur`, async () => {
            const res = await request(app).get(`/admin/course/${testCourseId}/add-lesson`).set('Cookie', adminCookie);
            expect(res.status).not.toBe(500);
            expect(res.status).not.toBe(404);
        });
        
        it(`Route dynamique: /admin/lesson/:id/quizzes devrait charger sans erreur`, async () => {
            const res = await request(app).get(`/admin/lesson/${testLessonId}/quizzes`).set('Cookie', adminCookie);
            expect(res.status).not.toBe(500);
            expect(res.status).not.toBe(404);
        });
    });

    // ==========================================
    // TESTS DES ROUTES ETUDIANTS
    // ==========================================
    describe('Panel Étudiant', () => {
        const studentUrls = [
            '/student',
            '/student/payment',
            '/student/profile'
        ];

        studentUrls.forEach(url => {
            it(`Route statique: ${url} devrait charger sans erreur 500 (Vue EJS valide)`, async () => {
                const res = await request(app).get(url).set('Cookie', studentCookie);
                expect([200, 302]).toContain(res.status); // 302 est acceptable si une redirection conditionnelle est prévue
                expect(res.status).not.toBe(500);
                expect(res.status).not.toBe(404);
            });
        });
    });

    // ==========================================
    // TESTS DES ROUTES PUBLIQUES
    // ==========================================
    describe('Pages Publiques', () => {
        const publicUrls = [
            '/login',
            '/register',
            '/privacy',
            '/terms'
        ];

        publicUrls.forEach(url => {
            it(`Page publique: ${url} devrait charger sans erreur 500`, async () => {
                const res = await request(app).get(url);
                expect(res.status).not.toBe(500);
            });
        });
    });

    afterAll(async () => {
        // Nettoyage complet
        await knex('lessons').where({ id: testLessonId }).delete();
        await knex('courses').where({ id: testCourseId }).delete();
        await knex('users').where({ id: testAdminId }).delete();
        await knex('users').where({ id: testStudentId }).delete();
        
        // Fermeture des connexions pour libérer Jest
        await knex.destroy();
        const db = require('../models/db');
        if (db.pool && typeof db.pool.end === 'function') {
            await new Promise(resolve => db.pool.end(resolve));
        }
    });
});
