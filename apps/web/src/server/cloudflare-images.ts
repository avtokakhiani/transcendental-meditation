/** Runtime switch shared by public delivery and the rendition scheduler. */
export function cloudflareImagesConfigured() {
  return process.env.CLOUDFLARE_IMAGES_ENABLED === 'true';
}

/** The Azure default hostname and local development do not serve Cloudflare URLs. */
export function cloudflareImagesForHost(host: string | null) {
  return cloudflareImagesConfigured() && (host === 'www.learntm.ge' || host === 'learntm.ge');
}

/** Proxy supplies the actual request path, including authenticated preview routes. */
export function cloudflareImagesForPublicPage(requestHeaders: Pick<Headers, 'get'>) {
  const path = requestHeaders.get('x-learntm-public-path');
  return Boolean(path?.startsWith('/') && !/^\/(?:admin|api|\.auth)(?:\/|$)/.test(path)
    && cloudflareImagesForHost(requestHeaders.get('host')));
}
