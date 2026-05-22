const axios = require('axios');
const mongoose = require('mongoose');

async function debugErrors() {
  try {
    await mongoose.connect('mongodb+srv://janaki:janakiraman2005@cluster0.qk5m1fd.mongodb.net/?appName=Cluster0');
    console.log('Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Get all progresses
    const progresses = await db.collection('progresses').find({}).toArray();
    console.log(`Found ${progresses.length} progress documents.`);

    for (const prog of progresses) {
      // Find the user to get a token (we need a token to hit the API, or we can just call the controller logic directly)
      const userId = prog.userId;
      const courseId = prog.courseId;
      const modules = prog.modules;
      
      if (!modules || modules.length === 0 || !modules[0].lessons || modules[0].lessons.length === 0) {
        continue;
      }
      
      const moduleId = modules[0].moduleId;
      const lessonId = modules[0].lessons[0].lessonId;
      
      console.log(`Testing Course: ${courseId}, Module: ${moduleId}, Lesson: ${lessonId}`);

      // We'll simulate the backend logic to see where it crashes
      const progress = await db.collection('progresses').findOne({ userId, courseId });
      if (!progress) {
        console.log('Progress not found'); continue;
      }
      
      const modProgress = progress.modules.find(m => m.moduleId.toString() === moduleId.toString());
      if (!modProgress) {
        console.log('Module progress not found'); continue;
      }

      const lessonProgress = modProgress.lessons.find(l => l.lessonId.toString() === lessonId.toString());
      if (!lessonProgress) {
        console.log('Lesson progress not found'); continue;
      }

      const course = await db.collection('courses').findOne({ _id: courseId });
      if (!course) {
        console.log('Course not found'); continue;
      }

      const courseModule = course.modules.find(m => m._id.toString() === moduleId.toString());
      if (!courseModule) {
        console.log('CRASH IMMINENT: courseModule is undefined!'); 
        // This would cause `courseModule.quizId` to throw an error!
        continue;
      }
      
      console.log('No obvious crashes found for this progress doc.');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

debugErrors();
