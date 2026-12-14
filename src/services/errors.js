class CustomHttpError extends Error {
  constructor(message, options = {}) {
    super(message);

    this.name = "CustomHttpError";
    this.statusCode = options.statusCode ?? 0;
    this.responseText = options.responseText ?? message;
    this.payload = options.payload ?? null;
    this.responseCode = options.responseCode ?? null;
  }
}

export default CustomHttpError;
