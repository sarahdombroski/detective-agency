export const addVariables = (req, res, next) => {
  res.locals.NODE_ENV = process.env.NODE_ENV?.toLowerCase() || 'production';
  res.locals.user = req.session.user || null;
  next();
}