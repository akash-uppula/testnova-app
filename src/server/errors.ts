export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Also used for other learners' records, so their existence is never revealed. */
export const notFound = (what: string) => new HttpError(404, "not_found", `${what} was not found.`);
