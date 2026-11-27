const courseService = require('../services/courseService');
const lessonService = require('../services/lessonService');

/**
 * Controller pour la gestion des cours et des leçons côté administration
 */
class AdminCourseController {
    static async getCourses(req, res) {
        try {
            const courses = await courseService.getAllCoursesWithStats();
            res.render('admin/courses', { 
                title: 'إدارة الدورات', 
                courses 
            });
        } catch (error) {
            console.error('AdminCourseController.getCourses Error:', error);
            res.status(500).send("Erreur interne");
        }
    }

    static async addCourse(req, res) {
        try {
            await courseService.addCourse(req.body);
            res.redirect('/admin/courses');
        } catch (error) {
            console.error('AdminCourseController.addCourse Error:', error);
            res.redirect('/admin/courses');
        }
    }

    static async getAddLesson(req, res) {
        try {
            const courseId = req.params.id;
            const content = await lessonService.getCourseContent(courseId);
            if (!content) return res.redirect('/admin/courses');
            
            res.render('admin/add_lesson', { 
                title: 'إدارة دروس ' + content.course.title, 
                courseId: courseId,
                course: content.course,
                chapters: content.chapters,
                lessons: content.lessons
            });
        } catch (error) {
            console.error('AdminCourseController.getAddLesson Error:', error);
            res.redirect('/admin/courses');
        }
    }

    static async addLesson(req, res) {
        const courseId = req.params.id || req.body.course_id;
        try {
            await lessonService.addLesson(courseId, req.body, req.files);
            res.redirect(`/admin/course/${courseId}/add-lesson`);
        } catch (error) {
            console.error('AdminCourseController.addLesson Error:', error);
            res.redirect(`/admin/course/${courseId}/add-lesson`);
        }
    }

    static async addChapter(req, res) {
        try {
            const courseId = req.params.id || req.body.course_id;
            await lessonService.addChapter(courseId, req.body.title);
            res.redirect(`/admin/course/${courseId}/add-lesson`);
        } catch (error) {
            console.error('AdminCourseController.addChapter Error:', error);
            res.redirect('back');
        }
    }

    static async deleteChapter(req, res) {
        try {
            const chapterId = req.params.chapterId || req.params.id;
            const cId = req.params.id || req.body.course_id || await lessonService.getChapterCourseId(chapterId);
            
            await lessonService.deleteChapter(chapterId);
            
            if (cId) res.redirect(`/admin/course/${cId}/add-lesson`);
            else res.redirect('/admin/courses');
        } catch (error) {
            console.error('AdminCourseController.deleteChapter Error:', error);
            res.redirect('back');
        }
    }
}

module.exports = AdminCourseController;
