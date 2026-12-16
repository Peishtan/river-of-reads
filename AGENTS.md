# Project architecture

- Enforce public demo visibility in database SELECT policies for the anonymous role, restricted to the designated demo owner and unowned demo records; signed-in SELECT policies remain owner-only so unfiltered app queries cannot mix readers' libraries.
- Keep read-only live access regression checks in tests/security, separate from frontend unit tests, to exercise the same public data access visitors use.
