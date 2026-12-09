# Architecture rules
- Bible AI authenticates inside the edge handler with the auth server; keep gateway JWT verification disabled for signing-key compatibility.
- Reserve AI usage once per validated edge request through a service-role-only atomic database function before model calls; verse passages bypass reservations.
- Route frontend Bible AI calls through the shared authenticated invocation helper so all study tools display localized server errors.
- Phone installability is manifest-only; do not add an app-shell service worker or offline caching without an explicit offline request.
- Resolve daily readings through the selected-plan helper and explicit passage lists; retain each chapter's book identity so multi-book readings preserve audio and favorite references.
- Load complete daily scripture through the cancellable Bible API loader; reject incomplete responses and allow retry rather than silently displaying partial readings.
- Fetch full chapters through Bible API's data endpoint with canonical book IDs; reference lookup treats single-chapter books as individual verses.