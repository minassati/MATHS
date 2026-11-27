const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const courses = [
    { title: 'بنية وهندسة أفراد بعض الأنواع الكيميائية', description: 'دراسة بنية الذرة، التوزيع الإلكتروني، والجدول الدوري.', level: '1', image: 'https://images.unsplash.com/photo-1603126854598-f4b665c87df6?auto=format&fit=crop&q=80&w=800' },
    { title: 'القوة والحركات المستقيمة والمنحنية', description: 'مفاهيم السرعة، التسارع، ومبدأ العطالة.', level: '1', image: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&q=80&w=800' },
    
    { title: 'المقاربة الطاقوية', description: 'الطاقة الحركية، الكامنة، ومبدأ انحفاظ الطاقة.', level: '2', image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=800' },
    { title: 'تعيين كمية المادة عن طريق المعايرة', description: 'الأحماض والأسس، وتفاعلات الأكسدة والإرجاع.', level: '2', image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&q=80&w=800' },
    { title: 'مفهوم الحقل المغناطيسي', description: 'دراسة المغانط، حقل الأرض، وتأثير التيار الكهربائي.', level: '2', image: 'https://images.unsplash.com/photo-1517420704952-d9f39740e537?auto=format&fit=crop&q=80&w=800' },

    { title: 'المتابعة الزمنية لتحول كيميائي', description: 'سرعة التفاعل، العوامل الحركية، وطرق المتابعة.', level: '3', image: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&q=80&w=800' },
    { title: 'التحولات النووية', description: 'النشاط الإشعاعي، التناقص الإشعاعي، والانشطار والاندماج.', level: '3', image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=800' },
    { title: 'الظواهر الكهربائية (RC, RL)', description: 'دراسة المكثفات والوشائع وتطور التوتر والتيار.', level: '3', image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&q=80&w=800' },
    { title: 'تطور جملة ميكانيكية', description: 'قوانين نيوتن، حركة الكواكب، السقوط الشاقولي والقذائف.', level: '3', image: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&q=80&w=800' }
];

db.serialize(() => {
    const stmt = db.prepare('INSERT INTO courses (title, description, level, image) VALUES (?, ?, ?, ?)');
    courses.forEach(c => {
        stmt.run(c.title, c.description, c.level, c.image);
    });
    stmt.finalize();
    console.log('Courses seeded successfully!');
});

db.close();
