import { Router } from "express";
import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import { emailExists, saveUser, getAllUsers, getUserById, updateUser } from '../models/auth/register.js';
import { findUserByEmail, verifyPassword } from '../models/auth/login.js';
import { registrationValidation, loginValidation } from "../middleware/validate.js";

const router = Router();

// Registration controllers

// display registration page
const showRegistrationPage = (req, res, next) => {
  try {
    res.render('auth/registration', {
      title: 'Registration Page'
    });
  } catch (error) {
    next(error);
  }
}

// register user function
const processRegistration = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/register');
  }
  
  const { name, email, password } = req.body;

  try {
    const emailValid = await emailExists(email);
    if (emailValid) {
      console.warn('Email is already registered');
      res.redirect('/register');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await saveUser(name, email, hashedPassword);
    console.log('User registered successfully');
    return res.redirect('/login');
  } catch (error) {
    next(error);
  }
};

// Edit controllers
const showEditAccountForm = async (req, res, next) => {
  const targetUserId = parseInt(req.params.id);
  const currentUser = req.session.user;

  try {
    const targetUser = await getUserById(targetUserId);
    if (!targetUser) {
      console.error('User not found.');
      return res.redirect('/register/list');
    }

    const canEdit = currentUser.id === targetUserId || currentUser.roleName === 'admin';
    if (!canEdit) {
      console.error('You do not have permission to edit this account.');
      return res.redirect('/register/list');
    }

    res.render('forms/registration/edit', {
      title: 'Edit Account',
      user: targetUser
    });
  } catch (error) {
    next(error);
  }
};

const processEditAccount = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach(error => {
      console.error(error.msg);
    });
    return res.redirect(`/register/${req.params.id}/edit`);
  }

  const targetUserId = parseInt(req.params.id);
  const currentUser = req.session.user;
  const { name, email } = req.body;

  try {
    const targetUser = await getUserById(targetUserId);

    if (!targetUser) {
      console.error('User not found.');
      return res.redirect('/register/list');
    }

    // Check permissions
    const canEdit = currentUser.id === targetUserId || currentUser.roleName === 'admin';

    if (!canEdit) {
      console.error('You do not have permission to edit this account.');
      return res.redirect('/register/list');
    }

    const emailTaken = await emailExists(email);
    if (emailTaken && targetUser.email !== email) {
      console.error('An account with this email already exists.');
      return res.redirect(`/register/${targetUserId}/edit`);
    }

    await updateUser(targetUserId, name, email);
    if (currentUser.id === targetUserId) {
      req.session.user.name = name;
      req.session.user.email = email;
    }

    console.log('Account updated successfully.');
    res.redirect('/register/list');
  } catch (error) {
    next(error);
  }
};

// Login controllers

// display page
const showLoginPage = (req, res, next) => {
  try {
    res.render('auth/login', {
      title: 'Login Page'
    });
  } catch (error) {
    next(error);
  }
}

const processLogin = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      errors.array().forEach(error => {
          console.error(error.msg);
      });
      return res.redirect('/login');
  }
  
  const { email, password } = req.body;

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      console.error('Invalid email or password');
      return res.redirect('/login');
    }

    const passwordVerified = await verifyPassword(password, user.password);
    if (passwordVerified == false) {
      console.error("Invalid email or password");
      return res.redirect('/login');
    }
    delete user.password;
    req.session.user = user;
    return res.redirect('/dashboard');
  } catch (error) {
    next(error);
  }
};

export const processLogout = (req, res, next) => {
  try {
    if (!req.session) {
      return res.redirect('/');
    }
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('connect.sid');
      return res.redirect('/');
    });
  } catch (error) {
    next(error);
  }
};

export const showDashboard = (req, res, next) => {
  try {
    const user = req.session.user;
    const sessionData = req.session;

    if (user && user.password) {
        console.error('Security error: password found in user object');
        delete user.password;
    }
    if (sessionData.user && sessionData.user.password) {
        console.error('Security error: password found in sessionData.user');
        delete sessionData.user.password;
    }

    res.render('dashboard', {
      title: 'Dashboard',
      user,
      sessionData
    });
  } catch (error) {
    next(error);
  }
};

// Router get/posts
router.get('/register', showRegistrationPage);
router.post('/register', registrationValidation, processRegistration);
// TODO implement edit router pushes
router.get('/login', showLoginPage);
router.post('/login', loginValidation, processLogin);

router.post('/logout', processLogout);

export default router;
