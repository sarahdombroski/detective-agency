// Route handlers for static pages
export const homePage = (req, res, next) => {
  try {
    res.render('home', { title: 'Home' });
  } catch (error) {
    next(error);
  }
};

export const displayDashboard = (req, res, next) => {
  try {
    const role = req.session.user.role;
    const dashboards = {
      rookie: "dashboard/rookie",
      senior: "dashboard/senior",
      admin: "dashboard/admin"
    };
    const view = dashboards[role];
    if (!view) {
      const err = new Error(`No dashboard configured for role: ${role}`);
      err.status = 403;
      return next(err);
    }

    return res.render(view, {
      title: "Detective Dashboard"
    });
  } catch (error) {
    next(error);
  }
}