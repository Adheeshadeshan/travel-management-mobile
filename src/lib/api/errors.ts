export type ApiErrorOptions = ErrorOptions & {
  /** True when no response arrived within the request timeout. */
  timedOut?: boolean;
};

export class ApiError extends Error {
  /** True when the request gave up waiting (e.g. the database was waking up), not refused. */
  public readonly timedOut: boolean;

  constructor(
    message: string,
    public readonly path: string,
    public readonly status?: number, // undefined = API unreachable (no response)
    { timedOut = false, ...options }: ApiErrorOptions = {}, // e.g. { cause } with the network error
  ) {
    super(message, options);
    this.name = "ApiError";
    this.timedOut = timedOut;
  }
}
