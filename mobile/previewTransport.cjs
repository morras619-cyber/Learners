// Development preview transport. Only the preview entry point imports this module.
function previewOrigin(value) {
  const u = new URL(value.trim());
  if (
    u.protocol !== "https:" ||
    !u.hostname.endsWith(".vercel.app") ||
    u.port ||
    u.username ||
    u.password ||
    u.pathname !== "/" ||
    u.search ||
    u.hash
  )
    throw Error("invalid_preview_origin");
  return u.origin;
}
function previewFetch(base, key, fetcher = fetch) {
  const origin = previewOrigin(base);
  if (typeof key !== "string" || !key || /\s/.test(key)) throw Error("invalid_preview_key");
  return (url, options = {}) => {
    const target = new URL(url);
    if (target.origin !== origin || !target.pathname.startsWith("/api/mobile/v1/"))
      throw Error("invalid_preview_target");
    return fetcher(url, {
      ...options,
      redirect: "error",
      credentials: "omit",
      headers: { ...options.headers, "x-vercel-protection-bypass": key },
    });
  };
}
module.exports = { previewOrigin, previewFetch };
