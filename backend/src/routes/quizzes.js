const express = require('express');
const router = express.Router();
const { getQuiz, submitQuiz, getMyAttempts, createQuiz, updateQuiz, deleteQuiz, getCourseQuizzes } = require('../controllers/quizController');
const { protect, adminOnly, strictAdmin } = require('../middleware/auth');

router.get('/course/:courseId', protect, getCourseQuizzes);
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, submitQuiz);
router.get('/:id/attempts', protect, getMyAttempts);
router.post('/', protect, strictAdmin, createQuiz);
router.put('/:id', protect, strictAdmin, updateQuiz);
router.delete('/:id', protect, strictAdmin, deleteQuiz);

module.exports = router;
