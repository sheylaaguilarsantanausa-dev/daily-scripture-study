# Draft changes
- [x] Require verified login for every Bible AI request and preserve signed-in callers.
- [x] Enforce 20 requests per user per UTC day atomically, excluding verse passages; verify access and translated errors.
- [x] Add phone home-screen metadata and icons without offline caching.
- [x] Verify draft behavior locally with mocked model responses; do not publish, accept, or deploy to live.
- Actual iOS/Android installation and live model responses remain unverified because this draft must not be published or deployed.