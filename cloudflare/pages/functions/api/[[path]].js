export function onRequest({request, env}) {
  return env.PORTFOLIO.fetch(request);
}
