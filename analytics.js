/* Optional Cloudflare visitor analytics. The application works without it. */
(() => {
  'use strict';

  // Public site identifier from Cloudflare Web Analytics, never an account/API secret.
  // Public Web Analytics identifier for the shared GitHub Pages hostname.
  const siteToken = 'cda861c5ba4542ee8012d892814d578e';
  const productionHost = 'kwondongha0219-dev.github.io';
  const projectPath = '/frost-pc/';

  const tokenPattern = /^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i;
  if (!tokenPattern.test(siteToken)) return;
  const {protocol, hostname, pathname, search} = window.location;
  if (protocol !== 'https:' || hostname !== productionHost || search) return;
  if (pathname !== projectPath && pathname !== `${projectPath}index.html`) return;

  const privacy = window.navigator;
  if (privacy.globalPrivacyControl === true) return;
  if ([privacy.doNotTrack, window.doNotTrack].some(value => value === '1' || value === 'yes')) return;
  if (document.getElementById('visitor-analytics')) return;

  try {
    const beacon = document.createElement('script');
    beacon.id = 'visitor-analytics';
    beacon.type = 'module';
    beacon.async = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.referrerPolicy = 'strict-origin-when-cross-origin';
    // Count document loads; builder actions and NEXUS hash navigation are not new visits.
    beacon.setAttribute('data-cf-beacon', JSON.stringify({token: siteToken, spa: false}));
    beacon.addEventListener('error', () => beacon.remove(), {once: true});
    document.head.appendChild(beacon);
  } catch {
    // Analytics is optional. A blocked provider must not interrupt the application.
  }
})();
