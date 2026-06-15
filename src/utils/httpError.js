export class HttpError extends Error {
  constructor(status, message, code = "HTTP_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function notFound(resource = "Recurso") {
  return new HttpError(404, `${resource} no encontrado`, "NOT_FOUND");
}
