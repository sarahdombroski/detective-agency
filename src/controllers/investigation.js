import { Router } from "express";
import { validationResult } from 'express-validator';
import { getInvestigationById, getInvestigationsByUserId } from "../models/investigation.js";
import { getCaseById } from "../models/case.js";
import { createSubmission, getSubmissionsByInvestigationId } from "../models/submission.js";
import { getSuspectsByCaseId } from "../models/suspect.js";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { getHistoryByInvestigationId } from "../models/statusHistory.js";
import { theoryValidation } from "../middleware/validate.js";

const router = Router();

const displayInvestigationListPage = async (req, res, next) => {
  try {
    const userId = req.session.user?.id;
    const investigations = await getInvestigationsByUserId(userId);
    res.render('investigations/list', {
      title: 'Investigation List',
      investigations: investigations
    });
  } catch (error) {
    next(error);
  }
};

const displayInvestigationDetailPage = async (req, res, next) => {
  try {
    const investigationId = req.params.investigationId;
    const investigation = await getInvestigationById(investigationId);
    if (!investigation) {
      const err = new Error(`Investigation ${investigationId} not found.`);
      err.status = 404;
      return next(err);
    }

    const submissions = await getSubmissionsByInvestigationId(investigationId);
    const status_history = await getHistoryByInvestigationId(investigationId);
    res.render('investigations/details', {
      title: 'Investigation Details',
      investigation: investigation,
      submissions: submissions,
      history: status_history
    });
  } catch (error) {
    next(error);
  }
}

const displayInvestigationForm = async (req, res, next) => {
  try {
    const investigationId = req.params.investigationId;
    const investigation = await getInvestigationById(investigationId);
    if (!investigation) {
      const err = new Error(`Investigation ${investigationId} not found.`);
      err.status = 404;
      return next(err);
    }

    const caseInfo = await getCaseById(investigation.case_id);
    const suspects = await getSuspectsByCaseId(investigation.case_id);

    res.render('investigations/report-form', {
      title: "Investigation Report",
      caseInfo: caseInfo,
      investigation: investigation,
      suspects: suspects
    });
  } catch (error) {
    next(error);
  }
}

const submitTheory = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/investigations');
  }
  try {
    const investigationId = req.params.investigationId;
    const investigation = await getInvestigationById(investigationId);
    const { suspectId, theory, reasoning } = req.body;

    // TODO: validation

    if (!investigation) {
      const err = new Error(`Investigation ${investigationId} not found.`);
      err.status = 404;
      return next(err);
    }

    if (!["investigating", "revision_needed"].includes(investigation.status)) {
      return res.status(409).send("This investigation is not accepting reports");
    }

    await createSubmission(investigationId, suspectId, theory, reasoning);
    return res.redirect(`/investigations/${investigationId}`);
  } catch (error) {
    next(error);
  }
}

router.get('/', displayInvestigationListPage);
router.get('/:investigationId', displayInvestigationDetailPage)
router.get('/:investigationId/report-form', requireLogin, requireRole("rookie"), displayInvestigationForm);
router.post('/:investigationId/report-form', requireLogin, requireRole("rookie"), theoryValidation, submitTheory);

export default router;
