# Security policy

Do not report vulnerabilities through public issues. Send the report to the
private Inroad security contact with a reproduction and impact summary.

The admin application may access customer data. All changes to authentication,
authorization, CI, dependencies, middleware, server-only API code, and hooks
need CODEOWNERS review. Never bypass hooks or CI with `--no-verify`.
