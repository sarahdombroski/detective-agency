# The Midnight Detective Agency

This site is live at [Detective Agency](https://detective-agency-4w99.onrender.com/)

## 1. Project Description

Welcome to The Midnight Detective Agency, an interactive, mystery-solving web application where users take on the role of detectives and work to solve fictional criminal cases.

Detectives can browse available cases, examine evidence, investigate suspects, and submit theories about what happened. Senior detectives review these theories, provide feedback, and determine whether an investigation has been successfully solved or requires further investigation.

The application is designed for mystery enthusiasts, puzzle lovers, and anyone who enjoys detective stories and solving fictional crimes. It provides an interactive experience that encourages critical thinking, problem-solving, and deductive reasoning.

This project was developed as a full-stack, server-side rendered web application to demonstrate backend development concepts, including relational databases, authentication, role-based authorization, CRUD operations, and multi-stage workflows.

### Technologies Used

- Node.js
- Express.js
- EJS
- PostgreSQL
- JavaScript
- HTML and CSS
- bcrypt
- Express Session
- Render

## 2. Database Schema

The Midnight Detective Agency uses a relational PostgreSQL database to manage users, cases, suspects, evidence, investigations, submissions, comments, and investigation status history.

The following Entity Relationship Diagram (ERD), exported from pgAdmin, illustrates the database tables, primary keys, foreign keys, and relationships used throughout the application.

![Entity Relationship Diagram](./docs/erd.png)

## 3. User Roles

The application utilizes role-based authorization to provide three levels of access, each with unique responsibilities and permissions.

### Rookie Detective (Standard User)

Rookie Detectives are the primary users of the application. Their responsibilities involve investigating and solving cases.

Permissions include:

- Register and log into an account.
- Browse available cases.
- Accept cases and begin investigations.
- Examine evidence and suspect information.
- Submit theories for review.
- Receive feedback from Senior Detectives.
- Revise and resubmit theories when necessary.
- View investigation progress and status history.

### Senior Detective (Reviewer)

Senior Detectives oversee investigations and evaluate theories submitted by Rookie Detectives.

Permissions include:

- View submitted investigation reports.
- Review theories and supporting reasoning.
- Provide feedback to Rookie Detectives.
- Approve theories and mark investigations as solved.
- Request revisions when a theory is incomplete or incorrect.

Senior Detectives do not have permission to manage user roles or delete core case content.

### Agency Director (Administrator)

The Agency Director oversees the management and operation of the detective agency and has the highest level of administrative access.

Permissions include:

- Access the administrative dashboard.
- View and manage user accounts.
- Manage user roles and permissions.
- Create, edit, delete, and publish cases.
- Manage case evidence and suspects.
- Oversee investigations and submitted reports.
- View agency statistics and activity.

## 4. Test Account Credentials

The following test accounts are provided to demonstrate the functionality and permissions associated with each user role.

| Role | Email |
|---|---|
| Rookie Detective | jr@example.com |
| Senior Detective | sr@example.com |
| Agency Director | admin@example.com |

## 5. Known Limitations

The current version of The Midnight Detective Agency focuses on the core investigation workflow, database functionality, and role-based user interactions.

Potential features for future development include:

- A comment feature for different cases.
- An experience point (XP) and detective ranking system.
- Achievements and badges for completing investigations.
- A competitive detective leaderboard.
- Real-time notifications for investigation updates and feedback.
- Interactive suspect interrogations.
- Progressive clue unlocking based on investigation progress.
- More advanced mysteries and puzzle-solving mechanics.

Known bugs: There is no way to edit your account as of right now. Currently the functionality is in there, just not implemented in the UI. I was also going to implement comments, but I did not end up having the bandwith to complete the necessary code for it.
