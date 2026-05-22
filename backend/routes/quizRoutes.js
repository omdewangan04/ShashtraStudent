const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getQuizzesByCourse,
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect);

router.post('/', authorize('admin'), validate(['title', 'courseId', 'questions']), createQuiz);
router.get('/course/:courseId', getQuizzesByCourse);
router.get('/:id', getQuiz);
router.put('/:id', authorize('admin'), updateQuiz);
router.delete('/:id', authorize('admin'), deleteQuiz);
router.post('/:id/submit', authorize('student'), validate(['answers', 'courseId']), submitQuiz);

module.exports = router;
