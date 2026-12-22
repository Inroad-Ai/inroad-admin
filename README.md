<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/inroad-logo-dark.png">
    <img alt="Inroad" src=".github/assets/inroad-logo-light.png" height="56">
  </picture>
</p>

<h3 align="center">inroad-admin</h3>

<p align="center">
  The admin panel for Inroad maintainers.
</p>

<p align="center">
  <a href="https://github.com/Inroad-Ai/inroad-docs">Docs</a> ·
  <a href="https://github.com/Inroad-Ai/inroad-admin/issues">Issues</a> ·
  <a href="https://github.com/Inroad-Ai/inroad-api/blob/staging/CONTRIBUTING.md">Contributing</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <a href="https://www.devweekends.com/dwosi"><img src="https://img.shields.io/badge/part%20of-DWOSI-f2a91c" alt="Part of DWOSI"></a>
</p>


The admin panel for Inroad maintainers: user lookup, service health, usage
stats and an audit log of admin actions. The app is being built in open pull
requests; `main` holds only the project files so far.

Inroad is a platform for people job hunting who have decided the job board is
a dead end: build a profile once, and the platform finds companies that fit,
researches each one properly, and drafts outreach that sounds like a real
person did the homework.

## How it fits

```
inroad-web (Next.js) ──> inroad-api (FastAPI + arq worker) ──> inroad-sourcing (public company data)
                                     └──> inroad-intelligence (opportunity feed) ──> inroad-sourcing
```

- The admin panel talks only to [`inroad-api`](https://github.com/Inroad-Ai/inroad-api), through
  its admin routes. It never calls the other services directly.
- How the services fit together:
  [system architecture](https://github.com/Inroad-Ai/inroad-docs/blob/main/docs/architecture/overview.md).

## Contributing

There is nothing to run on `main` yet. To help shape it, review the open pull requests or start
with the shared
[contributing guide](https://github.com/Inroad-Ai/inroad-api/blob/staging/CONTRIBUTING.md).

## Security

Report vulnerabilities privately, never in a public issue. See [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE).

The Inroad name and logo are not covered by the license: see [TRADEMARKS.md](TRADEMARKS.md). Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before contributing.

---

<p align="center">
  <a href="https://www.devweekends.com/dwosi">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://www.devweekends.com/brand/dw-wordmark-white.png">
      <img alt="Dev Weekends" src="https://www.devweekends.com/brand/dw-wordmark-black.png" height="32">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Inroad is part of <a href="https://www.devweekends.com/dwosi">DWOSI</a>, the Dev Weekends Open Source Initiative.</strong><br>
  DWOSI is an initiative of <a href="https://devweekends.com/">Dev Weekends</a>. Free and open to every contributor.
</p>

<p align="center">
  <a href="https://devweekends.com/">Website</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a> ·
  <a href="https://www.linkedin.com/company/devweekends/">LinkedIn</a> ·
  <a href="https://www.instagram.com/devweekends">Instagram</a> ·
  <a href="https://www.youtube.com/@devweekends">YouTube</a> ·
  <a href="https://discord.gg/Cy7Rgkf4Up">Discord</a>
</p>

<p align="center">
  Maintained by <strong>Abdul Moiz</strong> ·
  <a href="https://github.com/Abdul-Moiz31">GitHub</a> ·
  <a href="https://www.linkedin.com/in/im-abdulmoiz/">LinkedIn</a> ·
  <a href="https://medium.com/@iam-abdulmoiz">Medium</a> ·
  <a href="https://iamabdul-moiz.vercel.app/">Portfolio</a><br>
  <a href="mailto:abdul.moiz@devweekends.com">abdul.moiz@devweekends.com</a> ·
  <a href="mailto:abdulmoiz3140@gmail.com">abdulmoiz3140@gmail.com</a>
</p>
