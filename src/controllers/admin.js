import { Router } from "express";
import { validationResult } from 'express-validator';
import { requireLogin, requireRole } from "../middleware/auth.js";
import { deleteCase, getAllCases, getCaseById, publishCase, updateCase } from "../models/case.js";
import { getAllUsers, updateUserRole } from "../models/user.js";
import { createSuspect, getSuspectById, getSuspectsByCaseId, updateSuspect, deleteSuspect } from "../models/suspect.js";
import { createEvidence, deleteEvidence, getEvidenceByCaseId, getEvidenceById, updateEvidence } from "../models/evidence.js";
import { evidenceValidation, suspectValidation, updateCaseValidation } from "../middleware/validate.js";

const router = Router();

const displayCasesPage = async (req, res, next) => {
  try {
    const cases = await getAllCases();
    res.render('admin/cases', {
      title: "All Cases",
      cases: cases
    });
  } catch (error) {
    next(error);
  }
}

const displayUsersPage = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    res.render('admin/users', {
        title: "All Detectives",
        users: users,
        currentUserId: req.session.user.id
      });
  } catch (error) {
    next(error);
  }
}

const displayCaseDetailsPage = async (req, res, next) => {
  const caseId = req.params.caseId;
  try {
    const caseInfo = await getCaseById(caseId);
    const suspects = await getSuspectsByCaseId(caseId);
    const evidence = await getEvidenceByCaseId(caseId);
    res.render('admin/case-content', {
      title: "Manage Case",
      caseInfo: caseInfo,
      suspects: suspects,
      evidence: evidence
    })
  } catch (error) {
    next(error);
  }
}

const publishCaseAction = async (req, res, next) => {
  const caseId = req.params.caseId;
  try {
    await publishCase(caseId);
    res.redirect(`/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const deleteCaseAction = async (req, res, next) => {
  const caseId = req.params.caseId;
  try {
    await deleteCase(caseId);
    res.redirect('/admin/cases');
  } catch (error) {
    next(error);
  }
}

const saveCaseAction = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/admin/cases');
  }

  const caseId = req.params.caseId;
  const { title, description, difficulty, status } = req.body;

  try {
    await updateCase(caseId, title, description, difficulty);
    res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const displayAddSuspectForm = async (req, res, next) => {
  const { caseId } = req.params;
  try {
    const caseInfo = await getCaseById(caseId);
    res.render("admin/suspect-form", {
      title: "Add Suspect",
      caseInfo: caseInfo,
      suspect: null,
      isEditing: false
    })
  } catch (error) {
    next(error);
  }
}

const displayEditSuspectForm = async (req, res, next) => {
  const { caseId, suspectId } = req.params;
  try {
    const caseInfo = await getCaseById(caseId);
    const suspect = await getSuspectById(suspectId);
    res.render("admin/suspect-form", {
      title: "Add Suspect",
      caseInfo: caseInfo,
      suspect: suspect,
      isEditing: true
    })
  } catch (error) {
    next(error);
  }
}

const addSuspect = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/admin/cases');
  }
  
  const { caseId } = req.params;
  const { name, description, alibi, motive } = req.body;

  try {
    const caseInfo = await getCaseById(caseId);
    await createSuspect(caseId, name, description, alibi, motive);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const saveSuspect = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/admin/cases');
  }
  
  const { caseId, suspectId } = req.params;
  const { name, description, alibi, motive } = req.body;

  try {
    await updateSuspect(suspectId, name, description, alibi, motive);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const removeSuspect = async (req, res, next) => {
  const { caseId, suspectId } = req.params;
  try {
    await deleteSuspect(suspectId);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const displayAddEvidenceForm = async (req, res, next) => {
  const { caseId } = req.params;
  try {
    const caseInfo = await getCaseById(caseId);
    res.render("admin/evidence-form", {
      title: "Add Evidence",
      caseInfo: caseInfo,
      evidenceItem: null,
      isEditing: false
    })
  } catch (error) {
    next(error);
  }
}

const displayEditEvidenceForm = async (req, res, next) => {
  const { caseId, evidenceId } = req.params;
  try {
    const caseInfo = await getCaseById(caseId);
    const evidenceItem = await getEvidenceById(evidenceId);
    res.render("admin/evidence-form", {
      title: "Edit Evidence",
      caseInfo: caseInfo,
      evidenceItem: evidenceItem,
      isEditing: true
    })
  } catch (error) {
    next(error);
  }
}

const addEvidence = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/admin/cases');
  }

  const { caseId } = req.params;
  const { title, description, evidenceType } = req.body;

  try {
    const caseInfo = await getCaseById(caseId);
    await createEvidence(caseId, title, description, evidenceType);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const saveEvidence = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/admin/cases');
  }
  const { caseId, evidenceId } = req.params;
  const { title, description, evidenceType } = req.body;

  try {
    await updateEvidence(evidenceId, title, description, evidenceType);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const removeEvidence = async (req, res, next) => {
  const { caseId, evidenceId } = req.params;
  try {
    await deleteEvidence(evidenceId);
    return res.redirect(`/admin/cases/${caseId}`);
  } catch (error) {
    next(error);
  }
}

const changeUserRole = async (req, res, next) => {
  const userId = req.params.userId;
  const { role } = req.body;
  const currentUserId = req.session.user.id;

  if (userId === currentUserId) return res.status(403).send("You cannot change your own role.");
  try {
    await updateUserRole(userId, role);
    return res.redirect("/admin/users");
  } catch (error) {
    next(error);
  }
}

router.get('/cases', requireLogin, requireRole("admin"), displayCasesPage);
router.get('/users', requireLogin, requireRole("admin"), displayUsersPage);
router.get('/cases/:caseId', requireLogin, requireRole("admin"), displayCaseDetailsPage);

router.get('/cases/:caseId/suspects/new', requireLogin, requireRole("admin"), displayAddSuspectForm);
router.get('/cases/:caseId/suspects/:suspectId/edit', requireLogin, requireRole("admin"), displayEditSuspectForm);

router.get('/cases/:caseId/evidence/new', requireLogin, requireRole("admin"), displayAddEvidenceForm);
router.get('/cases/:caseId/evidence/:evidenceId/edit', requireLogin, requireRole("admin"), displayEditEvidenceForm);

router.post("/users/:userId/role", requireLogin, requireRole("admin"), changeUserRole)

router.post('/cases/:caseId/save', requireLogin, requireRole("admin"), updateCaseValidation, saveCaseAction);
router.post('/cases/:caseId/publish', requireLogin, requireRole("admin"), publishCaseAction);
router.post('/cases/:caseId/delete', requireLogin, requireRole("admin"), deleteCaseAction);

router.post('/cases/:caseId/suspects/new', requireLogin, requireRole("admin"), suspectValidation, addSuspect);
router.post('/cases/:caseId/suspects/:suspectId/edit', requireLogin, requireRole("admin"), suspectValidation, saveSuspect);
router.post('/cases/:caseId/suspects/:suspectId/delete', requireLogin, requireRole("admin"), removeSuspect);

router.post('/cases/:caseId/evidence/new', requireLogin, requireRole("admin"), evidenceValidation, addEvidence);
router.post('/cases/:caseId/evidence/:evidenceId/edit', requireLogin, requireRole("admin"), evidenceValidation, saveEvidence);
router.post('/cases/:caseId/evidence/:evidenceId/delete', requireLogin, requireRole("admin"), removeEvidence);

export default router;
