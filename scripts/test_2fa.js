const db = require('./models/db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const emailService = require('./services/emailService');

async function test2FAWorkflow() {
    console.log('=== TEST WORKFLOW 2FA / EMAIL VERIFICATION ===');
    const testEmail = `test_user_${Date.now()}@example.com`;
    const password = 'Password123!';
    const hashedPassword = await bcrypt.hash(password, 10);
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    console.log(`1. Creating test user with email: ${testEmail}`);
    db.run(
        'INSERT INTO users (name, email, password, role, is_verified, verification_token, verification_expires) VALUES (?, ?, ?, ?, 0, ?, ?)',
        ['Test 2FA User', testEmail, hashedPassword, 'student', token, expires],
        async function (err) {
            if (err) {
                console.error('❌ Insert Error:', err.message);
                process.exit(1);
            }
            const userId = this.lastID;
            console.log(`✅ User inserted with ID: ${userId}`);

            // Verify user state in DB
            db.get('SELECT * FROM users WHERE id = ?', [userId], async (err, user) => {
                if (err || !user) {
                    console.error('❌ User lookup failed:', err);
                    process.exit(1);
                }
                console.log(`2. User DB State -> is_verified: ${user.is_verified}, token exists: ${!!user.verification_token}`);
                if (user.is_verified !== 0 || !user.verification_token) {
                    console.error('❌ Expected is_verified=0 and valid verification_token!');
                    process.exit(1);
                }

                // Simulate email sending
                const verificationUrl = await emailService.sendVerificationEmail(testEmail, token, 'localhost:3000');
                console.log(`3. Generated email verification URL: ${verificationUrl}`);

                // Simulate clicking verification link
                db.run(
                    'UPDATE users SET is_verified = 1, verification_token = NULL, verification_expires = NULL WHERE verification_token = ?',
                    [token],
                    function (err) {
                        if (err) {
                            console.error('❌ Verification update error:', err);
                            process.exit(1);
                        }
                        console.log(`4. Account verified. Changes made: ${this.changes}`);

                        db.get('SELECT * FROM users WHERE id = ?', [userId], (err, updatedUser) => {
                            if (err || !updatedUser) {
                                console.error('❌ Final lookup failed');
                                process.exit(1);
                            }
                            console.log(`5. Final User DB State -> is_verified: ${updatedUser.is_verified}, token: ${updatedUser.verification_token}`);
                            if (updatedUser.is_verified === 1 && updatedUser.verification_token === null) {
                                console.log('🎉 ALL 2FA EMAIL VERIFICATION TESTS PASSED SUCCESSFULLY!');
                                process.exit(0);
                            } else {
                                console.error('❌ Final state check failed!');
                                process.exit(1);
                            }
                        });
                    }
                );
            });
        }
    );
}

test2FAWorkflow();
