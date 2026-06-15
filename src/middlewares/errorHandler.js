export function notFoundHandler(req, _res, next) {
  next({
    status: 404,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    code: "ROUTE_NOT_FOUND"
  });
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    error: true,
    message: error.message || "Error interno del servidor",
    code: error.code || "INTERNAL_ERROR"
  });
}
