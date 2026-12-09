const productionOrigins = new Set(['https://www.learntm.ge', 'https://learntm.ge']);

/** Trust exact approved origins; forwarded headers never establish trust. */
export function submissionOriginAllowed(request: Request) {
  const origin = request.headers.get('origin');
  if (process.env.NODE_ENV === 'production') {
    return origin !== null && productionOrigins.has(origin);
  }
  return origin === new URL(request.url).origin;
}
