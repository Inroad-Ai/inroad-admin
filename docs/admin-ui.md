# Admin console UI guide

How the console is organised, what each page is for, and the rules that keep
every page looking and behaving the same. Read it before adding a page, a
table or a chart. Colours, type and spacing come from `styles/tokens.css`,
which is a byte-identical copy of `inroad-web`'s; see
`inroad-docs/docs/design-tokens.md` for what each token means.

## Finding things

| Looking for                          | Go to                                                |
| ------------------------------------ | ---------------------------------------------------- |
| Is anything broken right now         | Overview, first row; details on System health        |
| One customer                         | `Ctrl K` (or `Cmd K`), type the start of their email |
| One run or user by id                | `Ctrl K`, paste the id                               |
| Why a run failed                     | Failures, open the run, read "What went wrong"       |
| A customer's runs or audit events    | `Ctrl K`, type the complete email                    |
| A company                            | `Ctrl K`, type the start of the domain               |
| Who changed something                | Audit log, filter by action or email                 |
| What AI work cost in tokens or calls | AI usage                                             |
| Tokens spent reading resumes         | AI usage, "Document reading", Resume parsing         |
| Tokens spent on Career Arc documents | AI usage, "Document reading", Career Arc documents   |
| Olostep credits, users vs. system    | Overview, "Olostep credits" chart                    |

The palette only builds links to filtered pages. It never calls the API, so it
adds no browser access to data. Pages an administrator's role cannot read are
not listed.

## Pages

| Section    | Page           | Route                              | Answers                                                                         |
| ---------- | -------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| Monitor    | Overview       | `/overview`                        | Growth, activation, research and outcomes for 7, 30 or 90 days                  |
| Monitor    | System health  | `/health`                          | Each service's status, latency and 24 hour or 7 day history; workers and queues |
| Monitor    | Failures       | `/failures`                        | Failed and partial runs, with the recorded error                                |
| Customers  | Users          | `/users`, `/users/:id`             | Accounts, and one customer's full record in tabs                                |
| Customers  | Companies      | `/companies`, `/companies/:domain` | Saved companies, people and signal counts, recent research                      |
| Operations | Runs           | `/runs`, `/runs/:id`               | Run history, and one run step by step                                           |
| Operations | Sourcing       | `/sourcing`                        | Run outcomes, extraction models, signal sources and their actions               |
| Operations | Intelligence   | `/intelligence`                    | Opportunity feed totals for today                                               |
| Operations | AI usage       | `/llm`                             | Document reading tokens, tokens by feature and model, Olostep calls and budgets |
| Governance | Audit log      | `/audit`                           | Every privileged action                                                         |
| Governance | Administrators | `/admins`                          | Console access and roles (owners only)                                          |

Overview charts usage over time ("Olostep credits" and "Model token usage",
next to Research runs and Pipeline outcomes). Each has a Details link to AI
usage, which holds the breakdowns, tables and budgets.

## Customer data is shown in full

The console shows customer data as stored: email in the user list, profile
contact details, the parsed resume, and every outreach message body. Nothing
is masked and there is no reveal step. Access is controlled by who holds a
console role, and every user record read writes a `users.view` audit event
naming what was opened (`list`, `detail`, `profile`, `outreach` and so on).
Keep console roles to the people who need them. Secrets are still never
returned: password hashes, refresh and OAuth tokens, encrypted API keys and
Google identifiers stay out of every response. Older `users.reveal_pii` audit
events still display as "Protected customer data revealed".

## Usage figures

- **Document reading** (AI usage) has one panel per reader, from
  `by_purpose` in `GET /admin/llm/usage`: Resume parsing (`resume_parse`) and
  Career Arc documents (`career_arc_parse`). Both are always listed, with zeros
  when nothing ran. "Usage by feature" ranks every purpose by tokens.
- **Olostep credits** (Overview chart) counts one credit per billable Olostep
  request per day; cache hits are free. "Used by users" is the `research_gap_fill`
  workload (gap filling inside the company research a user starts). "Used by
  the system" is `company_discovery` (background discovery for everyone). The
  figures come from Sourcing's stats, so they cover Olostep calls made by
  `inroad-sourcing`. The older direct Olostep calls inside `inroad-api`
  research are not metered yet and are not included.
- **Model token usage** (Overview chart) stacks daily tokens as Resume
  parsing, Career Arc documents and Other features (all remaining purposes).

Removed in the redesign because another view already shows the same data:

| Removed from Overview             | Where the data is now                    |
| --------------------------------- | ---------------------------------------- |
| Token volume chart                | AI usage, "Model tokens"                 |
| Tokens by model chart             | AI usage, "Usage by model"               |
| Olostep workload chart (two bars) | Overview "Olostep credits", and Sourcing |
| Service latency chart             | System health, per service, with history |
| Three operational cards           | Overview status row and usage charts     |

## Page anatomy

```text
PageHeader      title, one-line description, actions on the right
StatStrip       2, 3, 4 or 8 figures in one card, split by hairlines
Panel(s)        titled cards; flush panels hold tables
  FilterBar     a GET form; active filters become removable chips
  Table         rows; the whole row opens the record
  CursorPager   count on the left, First page and Next page on the right
```

- Gap between blocks is `gap-5`. Blocks never set their own top margin.
- Cards have no border. They are separated by shadow, as in the web app.
- Amber is for the page's primary action and the active nav marker.
- Filters, tabs, ranges and cursors live in the URL, so any view can be shared
  and the back button works. Build links with `hrefWith` (`lib/hrefs.ts`). It
  drops the cursor whenever another parameter changes.

## Building blocks

| Need                   | Use                                                                 |
| ---------------------- | ------------------------------------------------------------------- |
| Page title row         | `ui/PageHeader`                                                     |
| Titled card            | `ui/Panel` (`flush` for tables)                                     |
| Headline figures       | `ui/Stat` (`StatStrip`, `Delta`)                                    |
| Table                  | `ui/Table` (`Table`, `Th`, `Td`, `Tr`, `RowLink`, `CellLink`)       |
| Any status             | `ui/StatusBadge`. Add new statuses to its map, never a local colour |
| Label and value        | `ui/DetailList` (`Detail`, `CounterList`)                           |
| Share of a whole       | `ui/Meter`, with the value printed beside it                        |
| Time                   | `ui/Timestamp`: local time, UTC in the tooltip                      |
| View switch            | `ui/SegmentedLinks`; `TabLinks` for a record's sections             |
| Filters                | `composed/FilterBar`, `composed/RangeTabs`                          |
| Empty, denied, offline | `composed/ReadState`                                                |
| Any write              | `composed/ActionDialog` with `ReasonField` and `NoteField`          |
| Runs list              | `composed/runs/RunsTable`                                           |
| Audit list             | `composed/audit/AuditList`                                          |

`ui/` renders props only. `composed/` may use `lib/api` from Server Components
or `lib/actions` from client components, never both.

## Charts

All time charts are `ui/charts/TimeChart`: `area` for one trend, `stacked` for
parts of one count. It provides the axis, tooltip, legend with totals, empty
state and data table.

- One vertical axis. Two measures with different units are two charts.
- A colour keeps its meaning: teal for completed or research work, amber for
  signups, partial or discovery work and model output, rose only for failures.
  A softer step of a hue means the same result served from cache.
- Amber on a white card is below 3:1, so every chart keeps its legend and data
  table. Do not remove them.
- A range with no activity shows a message, not a flat line at zero.

## States every page needs

| State           | Behaviour                                                       |
| --------------- | --------------------------------------------------------------- |
| Loading         | `app/(admin)/loading.tsx` skeleton                              |
| No results      | `EmptyReadState` inside the card, with a reset when filtered    |
| 401             | redirect to `/login`                                            |
| 403             | `AccessDenied` in place                                         |
| 404             | `RecordNotFound` on record pages                                |
| 422             | `InvalidFilter` on list pages, `RecordNotFound` on record pages |
| 503 from a peer | `ServiceUnavailable`, or `PanelUnavailable` for one panel       |
| Anything else   | `app/(admin)/error.tsx` with the support id                     |

Only System health and Failures refresh on their own.

## Content security policy

`middleware.ts` sends a per-request nonce. `app/layout.tsx` reads it for the
theme script, which also keeps every page dynamic. Do not make a page static:
it would have no nonce and the browser would block its scripts.

## Before opening a pull request

```bash
pnpm format:check
pnpm typecheck
pnpm lint
pnpm build
bash scripts/check-tokens-drift.sh
```

Then check the page in both themes, at phone width, and with an empty list.
