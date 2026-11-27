const knex = require('../models/database');

async function getLessonWithQuizzes(lessonId) {
    const lesson = await knex('lessons')
        .join('courses', 'lessons.course_id', 'courses.id')
        .select('lessons.*', 'courses.title as course_title')
        .where('lessons.id', lessonId)
        .first();

    if (!lesson) return null;

    const quizzes = await knex('quizzes').where({ lesson_id: lessonId });
    
    return { lesson, quizzes };
}

async function addQuizQuestion(lessonId, { question, option_a, option_b, option_c, option_d, correct_option }) {
    await knex('quizzes').insert({
        lesson_id: lessonId,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option
    });
    return true;
}

async function deleteQuizQuestion(quizId) {
    await knex('quizzes').where({ id: quizId }).delete();
    return true;
}

module.exports = {
    getLessonWithQuizzes,
    addQuizQuestion,
    deleteQuizQuestion
};
