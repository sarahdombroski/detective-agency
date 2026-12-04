export const addVariables = (req, res, next) => {
  res.locals.NODE_ENV = process.env.NODE_ENV?.toLowerCase() || 'production';
  res.locals.user = req.session.user || null;
  res.locals.role = req.session.user?.role;
  next();
}