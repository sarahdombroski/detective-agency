import { Router } from "express";
import { requireLogin, requireRole } from "../middleware/auth.js";
import { deleteCase, getAllCases, getCaseById, publishCase, updateCase } from "../models/case.js";
import { getAllUsers, updateUserRole } from "../models/user.js";
import { createSuspect, getSuspectById, getSuspectsByCaseId, updateSuspect, deleteSuspect } from "../models/suspect.js";
import { createEvidence, deleteEvidence, getEvidenceByCaseId, getEvidenceById, updateEvidence } from "../models/evidence.js";

const router = Router();

const displayCasesPage = async (req, res) => {
  const cases = await getAllCases();
  res.render('admin/cases', {
    title: "All Cases",
    cases: cases
  });
}

const displayUsersPage = async (req, res) => {
  const users = await getAllUsers();
  res.render('admin/users', {
      title: "All Detectives",
      users: users,
      currentUserId: req.session.user.id
    });
}

const displayCaseDetailsPage = async (req, res) => {
  const caseId = req.params.caseId;
  const caseInfo = await getCaseById(caseId);
  const suspects = await getSuspectsByCaseId(caseId);
  const evidence = await getEvidenceByCaseId(caseId);
  res.render('admin/case-content', {
    title: "Manage Case",
    caseInfo: caseInfo,
    suspects: suspects,
    evidence: evidence
  })
}

const publishCaseAction = async (req, res) => {
  const caseId = req.params.caseId;
  await publishCase(caseId);
  res.redirect(`/cases/${caseId}`);
}

const deleteCaseAction = async (req, res) => {
  const caseId = req.params.caseId;
  await deleteCase(caseId);
  res.redirect('/admin/cases');
}

const saveCaseAction = async (req, res) => {
  const caseId = req.params.caseId;
  const { title, description, difficulty, status } = req.body;
  // TODO: validation
  await updateCase(caseId, title, description, difficulty);
  res.redirect(`/admin/cases/${caseId}`);
}

const displayAddSuspectForm = async (req, res) => {
  const { caseId } = req.params;
  const caseInfo = await getCaseById(caseId);
  res.render("admin/suspect-form", {
    title: "Add Suspect",
    caseInfo: caseInfo,
    suspect: null,
    isEditing: false
  })
}

const displayEditSuspectForm = async (req, res) => {
  const { caseId, suspectId } = req.params;
  const caseInfo = await getCaseById(caseId);
  const suspect = await getSuspectById(suspectId);
  res.render("admin/suspect-form", {
    title: "Add Suspect",
    caseInfo: caseInfo,
    suspect: suspect,
    isEditing: true
  })
}

const addSuspect = async (req, res) => {
  const { caseId } = req.params;
  const { name, description, alibi, motive } = req.body;
  // TODO: validation
  const caseInfo = await getCaseById(caseId);
  await createSuspect(caseId, name, description, alibi, motive);
  return res.redirect(`/admin/cases/${caseId}`);
}

const saveSuspect = async (req, res) => {
  const { caseId, suspectId } = req.params;
  const { name, description, alibi, motive } = req.body;
  // TODO: validation
  await updateSuspect(suspectId, name, description, alibi, motive);
  return res.redirect(`/admin/cases/${caseId}`);
}

const removeSuspect = async (req, res) => {
  const { caseId, suspectId } = req.params;
  await deleteSuspect(suspectId);
  return res.redirect(`/admin/cases/${caseId}`);
}

const displayAddEvidenceForm = async (req, res) => {
  const { caseId } = req.params;
  const caseInfo = await getCaseById(caseId);
  res.render("admin/evidence-form", {
    title: "Add Evidence",
    caseInfo: caseInfo,
    evidenceItem: null,
    isEditing: false
  })
}

const displayEditEvidenceForm = async (req, res) => {
  const { caseId, evidenceId } = req.params;
  const caseInfo = await getCaseById(caseId);
  const evidenceItem = await getEvidenceById(evidenceId);
  res.render("admin/evidence-form", {
    title: "Edit Evidence",
    caseInfo: caseInfo,
    evidenceItem: evidenceItem,
    isEditing: true
  })
}

const addEvidence = async (req, res) => {
  const { caseId } = req.params;
  const { title, description, evidenceType } = req.body;
  const caseInfo = await getCaseById(caseId);
  await createEvidence(caseId, title, description, evidenceType);
  return res.redirect(`/admin/cases/${caseId}`);
}

const saveEvidence = async (req, res) => {
  const { caseId, evidenceId } = req.params;
  const { title, description, evidenceType } = req.body;
  await updateEvidence(evidenceId, title, description, evidenceType);
  return res.redirect(`/admin/cases/${caseId}`);
}

const removeEvidence = async (req, res) => {
  const { caseId, evidenceId } = req.params;
  await deleteEvidence(evidenceId);
  return res.redirect(`/admin/cases/${caseId}`);
}

const changeUserRole = async (req, res) => {
  const userId = req.params.userId;
  const { role } = req.body;
  const currentUserId = req.session.user.id;

  if (userId === currentUserId) return res.status(403).send("You cannot change your own role.");
  await updateUserRole(userId, role);
  return res.redirect("/admin/users");
}

router.get('/cases', requireLogin, requireRole("admin"), displayCasesPage);
router.get('/users', requireLogin, requireRole("admin"), displayUsersPage);
router.get('/cases/:caseId', requireLogin, requireRole("admin"), displayCaseDetailsPage);

router.get('/cases/:caseId/suspects/new', requireLogin, requireRole("admin"), displayAddSuspectForm);
router.get('/cases/:caseId/suspects/:suspectId/edit', requireLogin, requireRole("admin"), displayEditSuspectForm);

router.get('/cases/:caseId/evidence/new', requireLogin, requireRole("admin"), displayAddEvidenceForm);
router.get('/cases/:caseId/evidence/:evidenceId/edit', requireLogin, requireRole("admin"), displayEditEvidenceForm);

router.post("/users/:userId/role", requireLogin, requireRole("admin"), changeUserRole)

router.post('/cases/:caseId/save', requireLogin, requireRole("admin"), saveCaseAction);
router.post('/cases/:caseId/publish', requireLogin, requireRole("admin"), publishCaseAction);
router.post('/cases/:caseId/delete', requireLogin, requireRole("admin"), deleteCaseAction);

router.post('/cases/:caseId/suspects/new', requireLogin, requireRole("admin"), addSuspect);
router.post('/cases/:caseId/suspects/:suspectId/edit', requireLogin, requireRole("admin"), saveSuspect);
router.post('/cases/:caseId/suspects/:suspectId/delete', requireLogin, requireRole("admin"), removeSuspect);

router.post('/cases/:caseId/evidence/new', requireLogin, requireRole("admin"), addEvidence);
router.post('/cases/:caseId/evidence/:evidenceId/edit', requireLogin, requireRole("admin"), saveEvidence);
router.post('/cases/:caseId/evidence/:evidenceId/delete', requireLogin, requireRole("admin"), removeEvidence);

export default router;