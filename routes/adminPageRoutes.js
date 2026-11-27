/**
 * routes/adminPageRoutes.js — Sous-routeur modulaire pour la gestion des pages et du Page Builder
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../models/db');
const { isAdmin } = require('../middlewares/auth');
const { purge } = require('../middlewares/cache');
const { uploadBuilderImg } = require('../middlewares/uploadMiddleware');

// ==== GESTION DES PAGES (PAGE BUILDER) ====

router.get('/pages', isAdmin, (req, res) => {
    db.all('SELECT id, title, slug FROM pages ORDER BY id DESC', [], (err, pages) => {
        if (err) return res.status(500).send(err.stack || err.message || String(err));
        res.render('admin/pages', { title: 'إدارة الصفحات', pages: pages || [] });
    });
});

router.post('/pages', isAdmin, (req, res) => {
    const { title, slug } = req.body;
    if (!title || !slug) return res.redirect('/admin/pages');
    
    // Generate basic HTML structure for new page
    const defaultHtml = `<div class="container py-5"><h1 class="text-center">${title}</h1><p class="text-center">محتوى الصفحة...</p></div>`;
    
    db.run('INSERT INTO pages (title, slug, html, css) VALUES (?, ?, ?, ?)', 
        [title, slug, defaultHtml, ''], function(err) {
            if (err) {
                console.error(err);
                return res.redirect('/admin/pages');
            }
            res.redirect(`/admin/builder/${this.lastID}`);
    });
});

router.post('/pages/duplicate/:id', isAdmin, (req, res) => {
    const pageId = req.params.id;
    db.get('SELECT * FROM pages WHERE id = ?', [pageId], (err, page) => {
        if (err || !page) return res.redirect('/admin/pages');
        
        const newTitle = page.title + ' (نسخة)';
        const newSlug = page.slug + '-' + Date.now();
        
        db.run('INSERT INTO pages (title, slug, html, css) VALUES (?, ?, ?, ?)',
            [newTitle, newSlug, page.html, page.css], () => {
                res.redirect('/admin/pages');
            });
    });
});

router.post('/pages/delete/:id', isAdmin, (req, res) => {
    db.run('DELETE FROM pages WHERE id = ?', [req.params.id], (err) => {
        if (!err && typeof purge === 'function') purge('/page/');
        res.redirect('/admin/pages');
    });
});

router.get('/builder/:id', isAdmin, (req, res) => {
    db.get('SELECT * FROM pages WHERE id = ?', [req.params.id], (err, page) => {
        if (err || !page) return res.status(404).send('Page non trouvée');
        // Render builder view (no admin wrapper, full screen)
        res.render('admin/builder', { title: 'محرر الصفحة', page: page });
    });
});

router.post('/builder/save/:id', isAdmin, (req, res) => {
    const pageId = req.params.id;
    const { html, css } = req.body;

    // Auto-save version before updating
    db.get('SELECT html, css FROM pages WHERE id = ?', [pageId], (err, old) => {
        if (old && old.html) {
            const label = new Date().toLocaleString('fr-FR');
            db.run('INSERT INTO page_versions (page_id, html, css, label) VALUES (?, ?, ?, ?)',
                [pageId, old.html, old.css, label]);
            // Keep only last 10 versions per page
            db.run(`DELETE FROM page_versions WHERE page_id = ? AND id NOT IN (
                SELECT id FROM page_versions WHERE page_id = ? ORDER BY id DESC LIMIT 10
            )`, [pageId, pageId]);
        }
        db.run('UPDATE pages SET html = ?, css = ? WHERE id = ?', [html, css, pageId], (err2) => {
            if (err2) { console.error(err2); return res.json({ success: false, error: err2.message }); }
            if (typeof purge === 'function') purge('/page/');
            res.json({ success: true });
        });
    });
});

// ==== ASSET MANAGER ====

router.get('/builder/assets', isAdmin, (req, res) => {
    const dir = path.join(__dirname, '..', 'public', 'uploads', 'builder-images');
    fs.readdir(dir, (err, files) => {
        if (err) return res.json({ assets: [] });
        const imgExts = ['.jpg','.jpeg','.png','.gif','.webp','.svg'];
        const assets = files
            .filter(f => imgExts.includes(path.extname(f).toLowerCase()))
            .map(f => ({
                src: '/uploads/builder-images/' + f,
                name: f,
                type: 'image',
                size: (() => { try { return fs.statSync(path.join(dir, f)).size; } catch(e) { return 0; } })()
            }))
            .reverse();
        res.json({ assets });
    });
});

router.post('/builder/assets/upload', isAdmin, uploadBuilderImg.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file' });
    res.json({
        success: true,
        data: { files: [{ src: '/uploads/builder-images/' + req.file.filename, url: '/uploads/builder-images/' + req.file.filename }] }
    });
});

router.delete('/builder/assets/:filename', isAdmin, (req, res) => {
    const filePath = path.join(__dirname, '..', 'public', 'uploads', 'builder-images', path.basename(req.params.filename));
    fs.unlink(filePath, (err) => {
        if (err) return res.status(404).json({ success: false });
        res.json({ success: true });
    });
});

// ==== SEO PANEL ====
router.post('/builder/seo/:id', isAdmin, (req, res) => {
    const { seo_title, seo_description, seo_keywords } = req.body;
    db.run('UPDATE pages SET seo_title=?, seo_description=?, seo_keywords=? WHERE id=?',
        [seo_title || '', seo_description || '', seo_keywords || '', req.params.id],
        (err) => {
            if (err) return res.json({ success: false, error: err.message });
            if (typeof purge === 'function') purge('/page/');
            res.json({ success: true });
        }
    );
});

// ==== VERSION HISTORY ====
router.get('/builder/versions/:id', isAdmin, (req, res) => {
    db.all('SELECT id, label, created_at, LENGTH(html) as size FROM page_versions WHERE page_id=? ORDER BY id DESC LIMIT 10',
        [req.params.id], (err, rows) => {
            res.json({ versions: rows || [] });
        }
    );
});

router.post('/builder/restore/:pageId/:versionId', isAdmin, (req, res) => {
    db.get('SELECT html, css FROM page_versions WHERE id=? AND page_id=?',
        [req.params.versionId, req.params.pageId], (err, ver) => {
            if (err || !ver) return res.status(404).json({ success: false, error: 'Version introuvable' });
            db.run('UPDATE pages SET html=?, css=? WHERE id=?',
                [ver.html, ver.css, req.params.pageId], (err2) => {
                    if (err2) return res.json({ success: false, error: err2.message });
                    if (typeof purge === 'function') purge('/page/');
                    res.json({ success: true, html: ver.html, css: ver.css });
                }
            );
        }
    );
});

// ==== MULTI-LANGUE ====
router.post('/pages/translate/:id', isAdmin, (req, res) => {
    const { targetLang } = req.body;
    db.get('SELECT * FROM pages WHERE id=?', [req.params.id], (err, page) => {
        if (err || !page) return res.status(404).json({ success: false });
        const newTitle  = page.title + (targetLang === 'fr' ? ' (FR)' : ' (AR)');
        const newSlug   = page.slug + '-' + targetLang + '-' + Date.now();
        const newLang   = targetLang || 'fr';
        db.run('INSERT INTO pages (title, slug, html, css, lang, lang_parent_id) VALUES (?,?,?,?,?,?)',
            [newTitle, newSlug, page.html || '', page.css || '', newLang, page.id],
            function(err2) {
                if (err2) return res.json({ success: false, error: err2.message });
                res.json({ success: true, newPageId: this.lastID, newSlug });
            }
        );
    });
});

router.post('/builder/lang/:id', isAdmin, (req, res) => {
    const { lang } = req.body;
    db.run('UPDATE pages SET lang=? WHERE id=?', [lang, req.params.id], (err) => {
        if (err) return res.json({ success: false });
        res.json({ success: true });
    });
});

module.exports = router;
