import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { getPendingSubmissions, getSubmissionById, reviewSubmission } from "../models/submission.js";
import { getCaseAnswer } from "../models/case.js";

const router = Router();

const displayReviewListPage = async (req, res) => {
  const reviews = await getPendingSubmissions();
  res.render('reviews/list', {
    title: 'Submissions to Review List',
    reviews: reviews
  });
}

const displayReviewDetailsPage = async (req, res) => {
  const reviewId = req.params.reviewId;
  const submission = await getSubmissionById(reviewId);
  if (!submission) return res.status(404).send("Submission not found");
  const answer = await getCaseAnswer(submission.case_id);
  res.render('reviews/details', {
    title: 'Review Submission',
    submission: submission,
    caseAnswer: answer
  });
}

const review = async (req, res) => {
  const submissionId = req.params.reviewId;
  const userId = req.session.user?.id;
  const { decision, feedback } = req.body;
  await reviewSubmission(submissionId, userId, decision, feedback);
  res.redirect('/reviews');
}

router.get('/', requireLogin, requireRole("senior"), displayReviewListPage);
router.get('/:reviewId', requireLogin, requireRole("senior"), displayReviewDetailsPage);
router.post('/:reviewId/submit', requireLogin, requireRole("senior"), review)

export default router;