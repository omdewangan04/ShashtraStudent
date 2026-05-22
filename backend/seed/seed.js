require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const ActivityLog = require('../models/ActivityLog');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB for seeding');
};

const clearDB = async () => {
  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Quiz.deleteMany({}),
    Progress.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);
  console.log('🗑️  Database cleared');
};

const seed = async () => {
  try {
    await connectDB();
    await clearDB();

    // ─── 1. Create Admin ──────────────────────────────────────────────────
    const admin = await User.create({
      name: 'Shashtra Admin',
      email: process.env.ADMIN_EMAIL || 'admin@shashtra.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'admin',
    });
    console.log('👤 Admin created:', admin.email);

    // ─── 2. Create Viewer ─────────────────────────────────────────────────
    const viewer = await User.create({
      name: 'Analytics Viewer',
      email: 'viewer@shashtra.com',
      password: 'Viewer@123456',
      role: 'viewer',
      createdBy: admin._id,
    });
    console.log('👁️  Viewer created:', viewer.email);

    // ─── 3. Create Students ───────────────────────────────────────────────
    const students = await User.insertMany([
      {
        name: 'Arjun Sharma',
        email: 'arjun@student.com',
        password: await bcrypt.hash('Student@123', 12),
        role: 'student',
        createdBy: admin._id,
      },
      {
        name: 'Priya Patel',
        email: 'priya@student.com',
        password: await bcrypt.hash('Student@123', 12),
        role: 'student',
        createdBy: admin._id,
      },
    ]);
    console.log(`👨‍🎓 ${students.length} students created`);

    // ─── 4. Create Course ─────────────────────────────────────────────────
    const course = await Course.create({
      title: 'Introduction to Web Development',
      description: 'A comprehensive beginner course covering HTML, CSS, and JavaScript fundamentals.',
      category: 'Programming',
      level: 'beginner',
      isPublished: true,
      createdBy: admin._id,
      modules: [
        {
          title: 'HTML Fundamentals',
          description: 'Learn the building blocks of the web.',
          order: 1,
          isLocked: false,
          lessons: [
            {
              title: 'Introduction to HTML',
              type: 'video',
              content: 'https://example.com/video/html-intro',
              description: 'What is HTML and why we need it.',
              duration: 600,
              order: 1,
              isPreview: true,
            },
            {
              title: 'HTML Tags and Elements',
              type: 'text',
              content: '# HTML Tags\n\nHTML uses tags like `<p>`, `<div>`, `<span>` etc.',
              description: 'Learn common HTML tags.',
              duration: 300,
              order: 2,
              isPreview: false,
            },
            {
              title: 'HTML Reference Sheet',
              type: 'pdf',
              content: 'https://example.com/pdf/html-reference.pdf',
              description: 'Download your HTML reference sheet.',
              duration: 0,
              order: 3,
              isPreview: false,
            },
          ],
        },
        {
          title: 'CSS Styling',
          description: 'Style your web pages with CSS.',
          order: 2,
          isLocked: true,
          lessons: [
            {
              title: 'Introduction to CSS',
              type: 'video',
              content: 'https://example.com/video/css-intro',
              description: 'What is CSS and how to use it.',
              duration: 720,
              order: 1,
              isPreview: false,
            },
            {
              title: 'CSS Selectors and Properties',
              type: 'text',
              content: '# CSS Selectors\n\nCSS selectors target HTML elements for styling.',
              description: 'Master CSS selectors.',
              duration: 400,
              order: 2,
              isPreview: false,
            },
          ],
        },
      ],
    });
    console.log('📚 Course created:', course.title);

    // ─── 5. Create Quiz for Module 1 ──────────────────────────────────────
    const moduleId = course.modules[0]._id;
    const quiz = await Quiz.create({
      title: 'HTML Fundamentals Quiz',
      courseId: course._id,
      moduleId,
      passingScore: 60,
      maxAttempts: 3,
      createdBy: admin._id,
      questions: [
        {
          questionText: 'What does HTML stand for?',
          options: [
            'HyperText Markup Language',
            'HyperText Making Language',
            'High Text Markup Language',
            'Home Tool Markup Language',
          ],
          correctAnswer: 0,
          explanation: 'HTML stands for HyperText Markup Language.',
          marks: 1,
        },
        {
          questionText: 'Which tag is used for the largest heading in HTML?',
          options: ['<h6>', '<h1>', '<head>', '<header>'],
          correctAnswer: 1,
          explanation: '<h1> is the largest heading tag in HTML.',
          marks: 1,
        },
        {
          questionText: 'What is the correct HTML element for inserting a line break?',
          options: ['<break>', '<lb>', '<br>', '<newline>'],
          correctAnswer: 2,
          explanation: '<br> is the self-closing line break tag.',
          marks: 1,
        },
      ],
    });

    // Attach quiz to module
    course.modules[0].quizId = quiz._id;
    await course.save();
    console.log('📝 Quiz created:', quiz.title);

    // ─── 6. Assign course to students ────────────────────────────────────
    const studentIds = students.map((s) => s._id);
    await User.updateMany(
      { _id: { $in: studentIds } },
      { $addToSet: { assignedCourses: course._id } }
    );

    // ─── 7. Create initial progress for students ──────────────────────────
    for (const student of students) {
      await Progress.create({
        studentId: student._id,
        courseId: course._id,
        modules: course.modules.map((mod, i) => ({
          moduleId: mod._id,
          isUnlocked: i === 0,
          lessons: mod.lessons.map((lesson) => ({
            lessonId: lesson._id,
            isCompleted: false,
            completedAt: null,
            timeSpent: 0,
          })),
        })),
      });
    }
    console.log('📊 Progress records created for students');

    // ─── 8. Activity Log ──────────────────────────────────────────────────
    await ActivityLog.insertMany(
      students.map((s) => ({
        studentId: s._id,
        action: 'course_enrolled',
        courseId: course._id,
        metadata: { courseName: course.title },
      }))
    );

    console.log('\n✅ Seeding complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 Admin:   admin@shashtra.com  / Admin@123456');
    console.log('👁️  Viewer:  viewer@shashtra.com / Viewer@123456');
    console.log('👨‍🎓 Student: arjun@student.com   / Student@123');
    console.log('👩‍🎓 Student: priya@student.com   / Student@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
