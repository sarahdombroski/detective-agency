import { Router } from "express";
import { getInvestigationById, getInvestigationsByUserId } from "../models/investigation.js";
import { getCaseById } from "../models/case.js";
import { createSubmission, getSubmissionsByInvestigationId } from "../models/submission.js";
import { getSuspectsByCaseId } from "../models/suspect.js";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { getHistoryByInvestigationId } from "../models/statusHistory.js";

const router = Router();

const displayInvestigationListPage = async (req, res) => {
  const userId = req.session.user?.id;
  const investigations = await getInvestigationsByUserId(userId);
  res.render('investigations/list', { 
    title: 'Investigation List',
    investigations: investigations
 });
};

const displayInvestigationDetailPage = async (req, res) => {
  const investigationId = req.params.investigationId;
  const investigation = await getInvestigationById(investigationId);
  const submissions = await getSubmissionsByInvestigationId(investigationId);
  const status_history = await getHistoryByInvestigationId(investigationId);
  res.render('investigations/details', {
    title: 'Investigation Details',
    investigation: investigation,
    submissions: submissions,
    history: status_history
  })
}

const displayInvestigationForm = async (req, res) => {
  const investigationId = req.params.investigationId;
  const investigation = await getInvestigationById(investigationId);
  if (!investigation) return res.status(404).render("errors/404");
  const caseInfo = await getCaseById(investigation.case_id);
  const suspects = await getSuspectsByCaseId(investigation.case_id);
  
  res.render('investigations/report-form', {
    title: "Investigation Report",
    caseInfo: caseInfo,
    investigation: investigation,
    suspects: suspects
  });
}

const submitTheory = async (req, res) => {
  const investigationId = req.params.investigationId;
  const investigation = await getInvestigationById(investigationId);
  const user = req.session.user;
  const { suspectId, theory, reasoning } = req.body; 
  if (!["investigating", "revision_needed"].includes(investigation.status)) return res.status(409).send("This investigation is not accepting reports");
  await createSubmission(investigationId, suspectId, theory, reasoning);
  return res.redirect(`/investigations/${investigationId}`);
}

router.get('/', displayInvestigationListPage);
router.get('/:investigationId', displayInvestigationDetailPage)
router.get('/:investigationId/report-form', requireLogin, requireRole("rookie"), displayInvestigationForm);
router.post('/:investigationId/report-form', requireLogin, requireRole("rookie"), submitTheory);

export default router;