const studentAdminService = require('../services/studentAdminService');
const { purgeStudents } = require('../routes/adminEmailRoutes');
const db = require('../models/db');

/**
 * Controller pour la gestion des étudiants et abonnements côté administration
 */
class AdminStudentController {
    static async getStudents(req, res) {
        try {
            res.set({
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
                'Pragma': 'no-cache',
                'Expires': '0'
            });
            res.removeHeader('ETag');

            const data = await studentAdminService.getStudentsWithSubscriptions();
            res.render('admin/students', { 
                title: 'إدارة الطلاب وتفعيل الاشتراكات', 
                students: data.students,
                pendingPaymentsCount: data.pendingPaymentsCount,
                studentGroups: data.studentGroups,
                success: req.query.success,
                error: req.query.error
            });
        } catch (error) {
            console.error('AdminStudentController.getStudents Error:', error);
            res.status(500).send("Erreur serveur");
        }
    }

    static async toggleSubscription(req, res) {
        try {
            const { level, action } = req.body;
            const result = await studentAdminService.toggleSubscription(req.params.id, level, action);
            res.json(result);
        } catch (error) {
            console.error('AdminStudentController.toggleSubscription Error:', error);
            res.status(400).json({ success: false, error: error.message });
        }
    }

    static async addStudent(req, res) {
        try {
            await studentAdminService.addStudent(req.body);
            res.redirect('/admin/students?success=student_added');
        } catch (error) {
            console.error('AdminStudentController.addStudent Error:', error);
            res.redirect('/admin/students?error=add_failed');
        }
    }

    static async deleteStudent(req, res) {
        const userId = req.params.id;
        try {
            await purgeStudents([userId]);
            res.redirect('/admin/students');
        } catch (err) {
            console.error('AdminStudentController.deleteStudent Error:', err);
            res.redirect('/admin/students?error=delete_failed');
        }
    }

    static updateStudentInfo(req, res) {
        const studentId = parseInt(req.params.id, 10);
        if (!studentId || isNaN(studentId) || studentId <= 0) {
            return res.redirect('/admin/students?error=invalid_id');
        }

        const { name, phone, wilaya } = req.body;
        const trimmedName = name ? name.trim() : '';
        const trimmedPhone = phone ? phone.trim() : null;
        const trimmedWilaya = wilaya ? wilaya.trim() : null;

        if (!trimmedName) {
            return res.redirect('/admin/students?error=missing_name');
        }

        db.run(
            "UPDATE users SET name = ?, phone = ?, wilaya = ? WHERE id = ? AND role = 'student'",
            [trimmedName, trimmedPhone, trimmedWilaya, studentId],
            (err) => {
                if (err) {
                    console.error('AdminStudentController.updateStudentInfo Error:', err);
                    return res.redirect('/admin/students?error=db_error');
                }
                res.redirect('/admin/students?success=info_updated');
            }
        );
    }

    static addGroup(req, res) {
        const { name, level } = req.body;
        if (!name || !level) return res.redirect('/admin/students?error=invalid_group');
        db.run("INSERT INTO student_groups (name, level) VALUES (?, ?)", [name, level], (err) => {
            if (err) console.error('AdminStudentController.addGroup Error:', err);
            res.redirect('/admin/students?success=group_created');
        });
    }
}

module.exports = AdminStudentController;
