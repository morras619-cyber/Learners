function createMobileApi(base, fetcher = fetch) {
  if (typeof base !== 'string' || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(base)) throw new Error('backend_not_configured');
  const root = base.replace(/\/$/, '') + '/api/mobile/v1';
  async function call(path, token, body, method = body === undefined ? 'GET' : 'POST') {
    const response = await fetcher(root + path, {
      method, redirect: 'error', credentials: 'omit',
      headers: { Accept: 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'request_failed');
    return data;
  }
  return {
    link: code => call('/device/link', undefined, {code}),
    children: token => call('/device/children', token),
    login: (token, childId, pin) => call('/session/login', token, {childId,pin}),
    profile: token => call('/profile', token),
    logout: token => call('/session/logout', token, undefined, 'POST'),
  };
}
module.exports = {createMobileApi};
