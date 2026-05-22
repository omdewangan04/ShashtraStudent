require('dotenv').config({ path: '../../../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const ActivityLog = require('../models/ActivityLog');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shashtra';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Quiz.deleteMany({}),
      Progress.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Super Admin',
      email: process.env.ADMIN_EMAIL || 'admin@shashtra.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'admin',
      isActive: true,
    });
    console.log('Admin created:', admin.email);

    // Create viewer
    await User.create({
      name: 'Analytics Viewer',
      email: 'viewer@shashtra.com',
      password: 'Viewer@123456',
      role: 'viewer',
      isActive: true,
    });

    // Create courses
    const courses = await Course.insertMany([
      {
        title: 'Introduction to Web Development',
        description: 'A comprehensive course covering HTML, CSS, JavaScript and modern web development practices. Learn to build responsive, accessible, and performant web applications from the ground up.',
        shortDescription: 'Master web development from scratch with HTML, CSS & JavaScript.',
        category: 'Web Development',
        level: 'beginner',
        tags: ['html', 'css', 'javascript', 'web'],
        thumbnail: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?w=800&h=450&fit=crop',
        isPublished: true,
        createdBy: admin._id,
        modules: [
          {
            title: 'HTML Fundamentals',
            description: 'Learn the building blocks of the web',
            order: 0,
            isLocked: false,
            lessons: [
              { title: 'Introduction to HTML', type: 'video', content: 'https://www.w3schools.com/html/', duration: 15, order: 0 },
              { title: 'HTML Structure & Tags', type: 'video', content: 'https://www.w3schools.com/html/', duration: 20, order: 1 },
              { title: 'HTML Forms & Input', type: 'pdf', content: 'https://www.w3schools.com/html/', duration: 25, order: 2 },
              { title: 'HTML Cheatsheet', type: 'notes', content: '# HTML Cheatsheet\n\n## Basic Tags\n- `<html>` - Root element\n- `<head>` - Document head\n- `<body>` - Document body\n- `<h1>` to `<h6>` - Headings\n- `<p>` - Paragraph\n- `<a>` - Anchor/Link\n- `<img>` - Image\n- `<div>` - Division\n- `<span>` - Inline container', duration: 5, order: 3 },
            ],
          },
          {
            title: 'CSS Styling',
            description: 'Style your web pages beautifully',
            order: 1,
            isLocked: true,
            lessons: [
              { title: 'CSS Selectors & Properties', type: 'video', content: '', duration: 20, order: 0 },
              { title: 'Flexbox Layout', type: 'video', content: '', duration: 30, order: 1 },
              { title: 'CSS Grid', type: 'video', content: '', duration: 25, order: 2 },
              { title: 'Responsive Design', type: 'pdf', content: '', duration: 20, order: 3 },
            ],
          },
          {
            title: 'JavaScript Basics',
            description: 'Add interactivity to your pages',
            order: 2,
            isLocked: true,
            lessons: [
              { title: 'Variables & Data Types', type: 'video', content: '', duration: 20, order: 0 },
              { title: 'Functions & Scope', type: 'video', content: '', duration: 25, order: 1 },
              { title: 'DOM Manipulation', type: 'video', content: '', duration: 30, order: 2 },
            ],
          },
        ],
      },
      {
        title: 'Python for Data Science',
        description: 'Learn Python programming and data science fundamentals using NumPy, Pandas, Matplotlib, and Scikit-learn. Master data analysis, visualization, and machine learning basics.',
        shortDescription: 'From Python basics to data analysis and machine learning.',
        category: 'Data Science',
        level: 'intermediate',
        tags: ['python', 'data science', 'pandas', 'numpy'],
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&h=450&fit=crop',
        isPublished: true,
        createdBy: admin._id,
        modules: [
          {
            title: 'Python Fundamentals',
            description: 'Core Python programming concepts',
            order: 0,
            isLocked: false,
            lessons: [
              { title: 'Python Syntax & Variables', type: 'video', content: '', duration: 20, order: 0 },
              { title: 'Lists, Tuples & Dictionaries', type: 'video', content: '', duration: 25, order: 1 },
              { title: 'Functions & Modules', type: 'video', content: '', duration: 30, order: 2 },
            ],
          },
          {
            title: 'Data Analysis with Pandas',
            description: 'Analyze data using Pandas library',
            order: 1,
            isLocked: true,
            lessons: [
              { title: 'DataFrames & Series', type: 'video', content: '', duration: 30, order: 0 },
              { title: 'Data Cleaning', type: 'video', content: '', duration: 35, order: 1 },
              { title: 'Data Aggregation', type: 'notes', content: '# Pandas Aggregation\n\n```python\ndf.groupby("category").agg({"value": ["sum", "mean", "count"]})\n```', duration: 10, order: 2 },
            ],
          },
        ],
      },
      {
        title: 'Digital Marketing Mastery',
        description: 'A complete guide to digital marketing including SEO, social media marketing, content strategy, email marketing, PPC advertising, and analytics. Build a strong online presence.',
        shortDescription: 'Master SEO, social media, email marketing and more.',
        category: 'Marketing',
        level: 'beginner',
        tags: ['marketing', 'seo', 'social media', 'analytics'],
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop',
        isPublished: true,
        createdBy: admin._id,
        modules: [
          {
            title: 'Digital Marketing Overview',
            description: 'Introduction to the digital marketing landscape',
            order: 0,
            isLocked: false,
            lessons: [
              { title: 'What is Digital Marketing?', type: 'video', content: '', duration: 15, order: 0 },
              { title: 'Marketing Channels Overview', type: 'pdf', content: '', duration: 20, order: 1 },
              { title: 'Building Your Strategy', type: 'video', content: '', duration: 25, order: 2 },
            ],
          },
          {
            title: 'SEO Fundamentals',
            description: 'Optimize for search engines',
            order: 1,
            isLocked: true,
            lessons: [
              { title: 'On-Page SEO', type: 'video', content: '', duration: 30, order: 0 },
              { title: 'Keyword Research', type: 'video', content: '', duration: 25, order: 1 },
              { title: 'Link Building', type: 'notes', content: '# Link Building Strategies\n\n1. Guest posting\n2. Broken link building\n3. Resource page links\n4. Outreach campaigns', duration: 10, order: 2 },
            ],
          },
        ],
      },
    ]);
    console.log('Courses created:', courses.length);

    // Create quizzes for first module of each course
    const quiz1 = await Quiz.create({
      title: 'HTML Fundamentals Quiz',
      description: 'Test your knowledge of HTML basics',
      courseId: courses[0]._id,
      moduleId: courses[0].modules[0]._id,
      passingScore: 70,
      maxAttempts: 3,
      createdBy: admin._id,
      questions: [
        {
          question: 'What does HTML stand for?',
          options: ['Hyper Text Markup Language', 'High Tech Machine Learning', 'Home Tool Markup Language', 'Hyperlink and Text Markup Language'],
          correctAnswer: 0,
          explanation: 'HTML stands for Hyper Text Markup Language.',
          points: 1,
        },
        {
          question: 'Which tag is used to create a hyperlink in HTML?',
          options: ['<link>', '<href>', '<a>', '<url>'],
          correctAnswer: 2,
          explanation: 'The <a> (anchor) tag is used to create hyperlinks.',
          points: 1,
        },
        {
          question: 'Which HTML element is used for the largest heading?',
          options: ['<h6>', '<h1>', '<heading>', '<head>'],
          correctAnswer: 1,
          explanation: '<h1> defines the most important/largest heading.',
          points: 1,
        },
        {
          question: 'What is the correct HTML for creating a checkbox?',
          options: ['<input type="checkbox">', '<checkbox>', '<check>', '<input type="check">'],
          correctAnswer: 0,
          explanation: 'The correct syntax is <input type="checkbox">.',
          points: 1,
        },
        {
          question: 'Which HTML attribute is used to define inline styles?',
          options: ['class', 'font', 'styles', 'style'],
          correctAnswer: 3,
          explanation: 'The style attribute is used to define inline CSS styles.',
          points: 1,
        },
      ],
    });

    // Attach quiz to module
    courses[0].modules[0].quizId = quiz1._id;
    await courses[0].save();

    const quiz2 = await Quiz.create({
      title: 'Python Basics Quiz',
      description: 'Test your Python fundamentals',
      courseId: courses[1]._id,
      moduleId: courses[1].modules[0]._id,
      passingScore: 60,
      maxAttempts: 3,
      createdBy: admin._id,
      questions: [
        {
          question: 'What is the correct way to create a variable in Python?',
          options: ['var x = 5', 'x = 5', 'int x = 5', 'declare x = 5'],
          correctAnswer: 1,
          explanation: 'Python uses dynamic typing. Simply write x = 5.',
          points: 1,
        },
        {
          question: 'Which function is used to print output in Python?',
          options: ['echo()', 'console.log()', 'print()', 'output()'],
          correctAnswer: 2,
          explanation: 'The print() function is used to output data in Python.',
          points: 1,
        },
        {
          question: 'How do you start a comment in Python?',
          options: ['//', '/*', '#', '--'],
          correctAnswer: 2,
          explanation: 'In Python, comments start with the # symbol.',
          points: 1,
        },
        {
          question: 'Which data type is used to store a sequence of characters?',
          options: ['int', 'float', 'bool', 'str'],
          correctAnswer: 3,
          explanation: 'str (string) is used to store sequences of characters.',
          points: 1,
        },
      ],
    });

    courses[1].modules[0].quizId = quiz2._id;
    await courses[1].save();

    // Create students
    const students = await User.insertMany([
      {
        name: 'Arjun Sharma',
        email: 'arjun@example.com',
        password: 'Student@123',
        mobile: '9876543210',
        role: 'student',
        isActive: true,
        createdBy: admin._id,
        enrolledCourses: [courses[0]._id, courses[1]._id],
      },
      {
        name: 'Priya Patel',
        email: 'priya@example.com',
        password: 'Student@123',
        mobile: '9876543211',
        role: 'student',
        isActive: true,
        createdBy: admin._id,
        enrolledCourses: [courses[0]._id, courses[2]._id],
      },
      {
        name: 'Rahul Kumar',
        email: 'rahul@example.com',
        password: 'Student@123',
        mobile: '9876543212',
        role: 'student',
        isActive: true,
        createdBy: admin._id,
        enrolledCourses: [courses[1]._id],
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha@example.com',
        password: 'Student@123',
        mobile: '9876543213',
        role: 'student',
        isActive: true,
        createdBy: admin._id,
        enrolledCourses: [courses[0]._id, courses[1]._id, courses[2]._id],
      },
      {
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        password: 'Student@123',
        role: 'student',
        isActive: false,
        createdBy: admin._id,
        enrolledCourses: [courses[2]._id],
      },
    ]);
    console.log('Students created:', students.length);

    // Update enrolled counts
    for (const course of courses) {
      const count = students.filter(s => s.enrolledCourses.some(c => c.toString() === course._id.toString())).length;
      await Course.findByIdAndUpdate(course._id, { enrolledCount: count });
    }

    // Create some progress data
    await Progress.create({
      userId: students[0]._id,
      courseId: courses[0]._id,
      totalLessons: courses[0].totalLessons,
      completedLessons: 2,
      overallProgress: 25,
      totalTimeSpent: 40,
      modules: courses[0].modules.map((mod, idx) => ({
        moduleId: mod._id,
        isUnlocked: idx === 0,
        completed: false,
        quizPassed: false,
        lessons: mod.lessons.map((l, li) => ({
          lessonId: l._id,
          completed: idx === 0 && li < 2,
          completedAt: idx === 0 && li < 2 ? new Date() : null,
          timeSpent: idx === 0 && li < 2 ? 20 : 0,
        })),
      })),
    });

    // Create activity logs
    const now = new Date();
    const activityData = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      for (const student of students.slice(0, 3)) {
        if (Math.random() > 0.3) {
          activityData.push({
            userId: student._id,
            action: 'lesson_view',
            courseId: student.enrolledCourses[0],
            date,
          });
        }
      }
    }
    await ActivityLog.insertMany(activityData);

    // Quiz attempts for demo
    await QuizAttempt.insertMany([
      {
        userId: students[0]._id,
        quizId: quiz1._id,
        courseId: courses[0]._id,
        moduleId: courses[0].modules[0]._id,
        score: 80,
        totalPoints: 5,
        earnedPoints: 4,
        passed: true,
        attemptNumber: 1,
        answers: quiz1.questions.map((q, i) => ({ questionId: q._id, selectedAnswer: i === 2 ? 1 : q.correctAnswer, isCorrect: i !== 2, points: i !== 2 ? 1 : 0 })),
      },
      {
        userId: students[1]._id,
        quizId: quiz1._id,
        courseId: courses[0]._id,
        moduleId: courses[0].modules[0]._id,
        score: 60,
        totalPoints: 5,
        earnedPoints: 3,
        passed: false,
        attemptNumber: 1,
        answers: quiz1.questions.map((q, i) => ({ questionId: q._id, selectedAnswer: q.correctAnswer, isCorrect: true, points: 1 })),
      },
    ]);

    console.log('\n✅ Seed completed successfully!\n');
    console.log('=================================');
    console.log('🔑 LOGIN CREDENTIALS:');
    console.log('=================================');
    console.log(`Admin:   admin@shashtra.com / Admin@123456`);
    console.log(`Viewer:  viewer@shashtra.com / Viewer@123456`);
    console.log(`Student: arjun@example.com / Student@123`);
    console.log(`Student: priya@example.com / Student@123`);
    console.log('=================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
