import { body } from 'express-validator';

export const createCaseValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 225 })
    .withMessage('Title must be between 2 and 225 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('difficulty')
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('Title must be between 2 and 20 characters'),
  body('evidenceTitle')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Title must be between 2 and 255 characters'),
  body('evidenceDesc')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('evidenceType')
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Title must be between 2 and 30 characters'),
  body('suspectName')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 250 })
    .withMessage('Name must be between 2 and 250 characters'),
  body('suspectDescription')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('suspectAlibi')
    .trim()
    .notEmpty()
    .withMessage('Alibi is required')
    .isLength({ max: 500 })
    .withMessage('Alibi must be less than 500 characters'),
  body('suspectMotive')
    .trim()
    .notEmpty()
    .withMessage('Motive is required')
    .isLength({ max: 500 })
    .withMessage('Motive must be less than 500 characters')
];

export const updateCaseValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 225 })
    .withMessage('Title must be between 2 and 225 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  body('difficulty')
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('Title must be between 2 and 20 characters'),
  body('status')
    .trim()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Please select a valid status'),
]

export const suspectValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 250 })
    .withMessage('Name must be between 2 and 250 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('alibi')
    .trim()
    .notEmpty()
    .withMessage('Alibi is required')
    .isLength({ max: 500 })
    .withMessage('Alibi must be less than 500 characters'),
  body('motive')
    .trim()
    .notEmpty()
    .withMessage('Motive is required')
    .isLength({ max: 500 })
    .withMessage('Motive must be less than 500 characters')
]

export const evidenceValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Title must be between 2 and 255 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('evidenceType')
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Title must be between 2 and 30 characters'),
]

export const theoryValidation = [
  body('suspectId')
    .trim()
    .notEmpty()
    .withMessage('Please select a suspect')
    .bail()
    .isInt({ min: 1 })
    .withMessage('Invalid suspect ID')
    .toInt(),
  body('theory')
    .trim()
    .notEmpty()
    .withMessage('Theory is required')
    .isLength({ max: 500 })
    .withMessage('Theory must be less than 500 characters'),
  body('reasoning')
    .trim()
    .notEmpty()
    .withMessage('Reasoning is required')
    .isLength({ max: 500 })
    .withMessage('Reasoning must be less than 500 characters'),
]

export const reviewValidation = [
  body('decision')
    .trim()
    .notEmpty()
    .withMessage('Decision is required'),
  body('feedback')
    .trim()
    .notEmpty()
    .withMessage('Feedback is required')
    .isLength({ max: 500 })
    .withMessage('Feedback must be less than 500 characters'),
]

export const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .isLength({ max: 255 })
        .withMessage('Email address is too long'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
];

export const registrationValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email address is too long'),
    body('emailConfirm')
        .trim()
        .custom((value, { req }) => value === req.body.email)
        .withMessage('Email addresses must match'),
    body('password')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number')
        .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
        .withMessage('Password must contain at least one special character')
        .matches(/[a-z]/)
        .withMessage('Password must contain at least one lowercase letter')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter'),
    body('passwordConfirm')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords must match')
];