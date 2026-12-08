import { Router } from "express";
import { validationResult } from 'express-validator';
import { requireLogin, requireRole } from "../middleware/auth.js";
import { getPendingSubmissions, getSubmissionById, reviewSubmission } from "../models/submission.js";
import { getCaseAnswer } from "../models/case.js";
import { reviewValidation } from "../middleware/validate.js";

const router = Router();

const displayReviewListPage = async (req, res, next) => {
  try {
    const reviews = await getPendingSubmissions();
    res.render('reviews/list', {
      title: 'Submissions to Review List',
      reviews: reviews
    });
  } catch (error) {
    next(error);
  }
}

const displayReviewDetailsPage = async (req, res, next) => {
  try {
    const reviewId = req.params.reviewId;
    const submission = await getSubmissionById(reviewId);
    if (!submission) {
      const err = new Error("Submission not found");
      err.status = 404;
      return next(err);
    }

    const answer = await getCaseAnswer(submission.case_id);
    res.render('reviews/details', {
      title: 'Review Submission',
      submission: submission,
      caseAnswer: answer
    });
  } catch (error) {
    next(error);
  }
}

const review = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach(error => {
        console.error(error.msg);
    });
    return res.redirect('/reviews');
  }
  try {
    const submissionId = req.params.reviewId;
    const userId = req.session.user?.id;
    const { decision, feedback } = req.body;
    const result = await reviewSubmission(submissionId, userId, decision, feedback);

    if (!result) {
      const err = new Error("Submission is not available for review.");
      err.status = 409;
      return next(err);
    }

    res.redirect('/reviews');
  } catch (error) {
    next(error);
  }
}

router.get('/', requireLogin, requireRole("senior"), displayReviewListPage);
router.get('/:reviewId', requireLogin, requireRole("senior"), displayReviewDetailsPage);
router.post('/:reviewId/submit', requireLogin, requireRole("senior"), reviewValidation, review)

export default router;
