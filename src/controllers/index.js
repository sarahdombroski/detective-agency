// Route handlers for static pages
export const homePage = (req, res) => {
  res.render('home', { title: 'Home' });
};

export const displayDashboard = (req, res) => {
  const role = req.session.user.role;
  const dashboards = {
    rookie: "dashboard/rookie",
    senior: "dashboard/senior",
    admin: "dashboard/admin"
  }
  const view = dashboards[role];
  return res.render(view, {
    title: "Detective Dashboard"
  });
}