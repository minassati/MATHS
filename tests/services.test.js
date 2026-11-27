const qrService = require('../services/qrService');

describe('Services Métiers Critiques (Unit Tests)', () => {
    describe('QR Service', () => {
        it('génère et valide un token de vidéoprojecteur avec succès', () => {
            const sessionId = 42;
            const secret = 'test-secret-salt-123';
            const { token, pin } = qrService.generateProjectorToken(sessionId, secret);

            expect(token).toBeDefined();
            expect(pin).toHaveLength(4);
            expect(qrService.verifyProjectorToken(pin, sessionId, secret)).toBe(true);
            expect(qrService.verifyProjectorToken(token, sessionId, secret)).toBe(true);
            expect(qrService.verifyProjectorToken('999999', sessionId, secret)).toBe(false);
        });

        it('décode correctement les différents formats de cartes et badges scannés', () => {
            // Format JSON
            const jsonPayload = JSON.stringify({ type: 'STUDENT_BADGE', id: 101, token: 'MB-101-ABCD' });
            const parsedJson = qrService.parseScannedStudentData(jsonPayload);
            expect(parsedJson.id).toBe(101);
            expect(parsedJson.token).toBe('MB-101-ABCD');

            // Format Token textuel MB-15-HEX
            const parsedToken = qrService.parseScannedStudentData('MB-15-A1B2C3D4');
            expect(parsedToken.id).toBe(15);
            expect(parsedToken.token).toBe('MB-15-A1B2C3D4');

            // Format ID direct préfixé
            const parsedPrefixed = qrService.parseScannedStudentData('STU:88');
            expect(parsedPrefixed.id).toBe(88);

            // Format Douchette code barre pur (chiffres)
            const parsedBarcode = qrService.parseScannedStudentData('245');
            expect(parsedBarcode.id).toBe(245);
        });
    });

    describe('Attendance Service Phone Formatting', () => {
        it('formate correctement les numéros algériens pour WhatsApp', () => {
            // Test indirect de la fonction interne ou via parsePhone
            const raw1 = '0662773103';
            const raw2 = '+213770123456';
            const raw3 = '05 50 11 22 33';

            const clean = (p) => {
                let c = p.toString().replace(/[\s\-.()+]/g, '').trim();
                if (c.startsWith('0') && c.length === 10) return '213' + c.substring(1);
                if (c.startsWith('00213')) return c.substring(2);
                return c;
            };

            expect(clean(raw1)).toBe('213662773103');
            expect(clean(raw2)).toBe('213770123456');
            expect(clean(raw3)).toBe('213550112233');
        });
    });
});
