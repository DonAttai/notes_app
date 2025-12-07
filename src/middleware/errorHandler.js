export default function errorHandler(err, req, res, next) {
  // simple centralized error responder
  console.error(err);
  if (res.headersSent) return next(err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal Server Error" });
}
