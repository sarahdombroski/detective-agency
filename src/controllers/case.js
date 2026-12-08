import { Router } from 'express';
import { validationResult } from 'express-validator';
import { createCase, getAllPublishedCases, getCaseById } from '../models/case.js';
import { createEvidence, getEvidenceByCaseId } from '../models/evidence.js';
import { createSuspect, getSuspectsByCaseId } from '../models/suspect.js';
import { getCommentsByCaseId } from '../models/comment.js';
import { requireLogin, requireRole } from '../middleware/auth.js';
import { createInvestigation } from '../models/investigation.js';
import { createCaseValidation } from '../middleware/validate.js';

const router = Router();

const displayCaseListPage = async (req, res, next) => {
  try {
    const sortBy = req.query.sort || 'difficulty';
    const cases = await getAllPublishedCases(sortBy);
    res.render('cases/list', {
      title: 'Case List',
      cases: cases,
      currentSort: sortBy
    });
  } catch (error) {
    next(error);
  }
};

const displayCaseDetailPage = async (req, res, next) => {
  try {
    const caseId = req.params.caseId;
    const caseInfo = await getCaseById(caseId);
    const evidence = await getEvidenceByCaseId(caseId);
    const suspects = await getSuspectsByCaseId(caseId);
    const comments = await getCommentsByCaseId(caseId);

    if (!caseInfo) {
      const err = new Error(`Case ${caseId} not found.`);
      err.status = 404;
      return next(err);
    }

    const canAccept = req.session.user?.role === "rookie" && caseInfo.status === "published";
    const canViewStatus = req.session.user?.id === caseInfo.created_by;

    res.render('cases/details', {
      title: `${caseInfo.title}`,
      caseInfo: caseInfo,
      suspects: suspects,
      evidence: evidence,
      comments: comments,
      canAcceptCase: canAccept,
      canViewCaseStatus: canViewStatus
    });
  } catch (error) {
    next(error);
  }
}

const acceptCase = async (req, res, next) => {
  const caseId = req.params.caseId;
  const userId = req.session.user.id;
  try {
    if (caseId <= 0) return res.status(400).send("Invalid Case Id");
  
    const investigation = await createInvestigation(userId, caseId);
    if (!investigation) return res.status(409).send("This case may already be accepted or is not published.")
    return res.redirect(
      `/investigations/${investigation.id}/report-form`
    );
  } catch (error) {
    next(error);
  }
}

const displayCaseCreationForm = async (req, res, next) => {
  try {
    res.render('cases/form', {
      title: "Create Case"
    });
  } catch (error) {
    next(error);
  }
}

const createCaseAction = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/cases');
  }

  const { title, description, difficulty, 
    evidenceTitle, evidenceDesc, evidenceType,
    suspectName, suspectDescription, suspectAlibi, suspectMotive
  } = req.body;
  const created_by = req.session.user.id;
  
  try {
    const newCase = await createCase(title, description, difficulty, created_by);
    await createEvidence(newCase.id, evidenceTitle, evidenceDesc, evidenceType);
    await createSuspect(newCase.id, suspectName, suspectDescription, suspectAlibi, suspectMotive)
    res.redirect(`/cases/${newCase.id}`);
  } catch (error) {
    next(error);
  }
}

router.get('/', displayCaseListPage);

router.get('/form', requireLogin, requireRole("admin"), displayCaseCreationForm);
router.post('/create', requireLogin, requireRole("admin"), createCaseValidation, createCaseAction);

router.get('/:caseId', displayCaseDetailPage);
router.post('/:caseId/accept', requireLogin, requireRole("rookie"), acceptCase);

export default router;
