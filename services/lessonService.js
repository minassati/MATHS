const knex = require('../models/database');

async function getCourseContent(courseId) {
    const course = await knex('courses').where({ id: courseId }).first();
    if (!course) return null;

    const chapters = await knex('chapters').where({ course_id: courseId }).orderBy('order_index', 'asc');
    const lessons = await knex('lessons').where({ course_id: courseId }).orderBy([
        { column: 'order_index', order: 'asc' },
        { column: 'id', order: 'asc' }
    ]);

    return { course, chapters, lessons };
}

function extractVideoUrl(body, files) {
    if (body && body.video_url_link && body.video_url_link.trim() !== '') {
        return body.video_url_link.trim();
    }
    if (files && files['video'] && files['video'].length > 0) {
        return '/uploads/videos/' + files['video'][0].filename;
    }
    return null;
}

function extractPdfUrl(body, files) {
    if (body && body.pdf_url_link && body.pdf_url_link.trim() !== '') {
        let url = body.pdf_url_link.trim();
        if (url.includes('drive.google.com/file/d/')) {
            url = url.replace(/\/view.*$/, '/preview');
        }
        return url;
    }
    if (files && files['pdf'] && files['pdf'].length > 0) {
        return '/uploads/pdfs/' + files['pdf'][0].filename;
    }
    return null;
}

async function addLesson(courseId, body, files) {
    const title = body.title;
    const chapter_id = body.chapter_id ? parseInt(body.chapter_id) : null;
    const simulation_url = body.simulation_url || null;

    const videoUrl = extractVideoUrl(body, files);
    const pdfUrl = extractPdfUrl(body, files);

    await knex('lessons').insert({
        course_id: courseId,
        title: title,
        video_url: videoUrl,
        pdf_url: pdfUrl,
        chapter_id: chapter_id,
        simulation_url: simulation_url
    });
    return true;
}

async function addChapter(courseId, title) {
    await knex('chapters').insert({ course_id: courseId, title });
    return true;
}

async function deleteChapter(chapterId) {
    await knex('chapters').where({ id: chapterId }).delete();
    return true;
}

async function getChapterCourseId(chapterId) {
    const chapter = await knex('chapters').where({ id: chapterId }).first();
    return chapter ? chapter.course_id : null;
}

module.exports = {
    getCourseContent,
    addLesson,
    addChapter,
    deleteChapter,
    getChapterCourseId
};
