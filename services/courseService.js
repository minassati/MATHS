const knex = require('../models/database');

/**
 * Récupère tous les cours avec le nombre de leçons associées
 */
async function getAllCoursesWithStats() {
    const courses = await knex('courses').orderBy('id', 'desc');
    const lessonCounts = await knex('lessons').select('course_id').count('* as count').groupBy('course_id');
    
    const countMap = {};
    lessonCounts.forEach(item => {
        countMap[item.course_id] = item.count || 0;
    });

    return courses.map(course => {
        course.lessonCount = countMap[course.id] || 0;
        return course;
    });
}

/**
 * Ajouter un nouveau cours
 */
async function addCourse({ title, description, level }) {
    await knex('courses').insert({ title, description, level });
    return true;
}

module.exports = {
    getAllCoursesWithStats,
    addCourse
};
