(function (window) {
  window.__env = window.__env || {};

  // API base URL (no trailing slash)
  // In development, leave empty to use the proxy (/api)
  // In production, set to the full backend URL e.g. 'http://your-server:9090'
  window.__env.apiBaseUrl = '';
})(this);
