# ServiceOps Requester Portal — Personas & Use Cases by Industry

**Purpose:** Ground the industry / department template proposal in *who* the requester is and *what* they come to the portal to do. Every template decision (which action cards, what sits above the fold, which OOB widgets are hidden) should trace back to a persona and a use case in this document.

**Status:** Proto-personas. These are built from domain knowledge and support patterns, not from ServiceOps customer research yet. Section 9 lists what to validate and with whom. Treat every persona as a hypothesis until two customer conversations per industry confirm it.

**How to read:** Each industry has 2–3 personas → a use-case table → the primary journey → the template implications. Section 11 maps personas to templates in one view.

---

## 1. Persona framework

All requester-side personas are described with the same attributes so they can be compared across industries.

| Attribute | Why it matters for the portal |
|---|---|
| **Role & context** | Where they physically are, what device, how much time they have |
| **Visit frequency** | Daily visitors learn the layout; monthly visitors need it self-explanatory |
| **Arrival intent** | Task / status check / information / "something is broken" — decides the top row |
| **Tech comfort** | Sets tolerance for forms, terminology, and search |
| **Goals** | What "done" looks like for them |
| **Pain points** | What blocks them today (in generic portals or outside any tool) |
| **Problem statement** | *[Persona] is a [type of user] who needs [experience] because [insight]* |
| **User stories** | *As a …, I want …, so that …* — the checklist for the template |

Three roles recur in every industry and are covered once in Section 10 rather than repeated: **the manager / approver**, **the portal admin**, and **the new joiner**.

---

## 2. IT (baseline department)

### Persona IT-1 — Priya, the everyday employee

| | |
|---|---|
| Role & context | Sales operations executive, laptop user, hybrid work, mid-sized enterprise |
| Visit frequency | 1–2× a month, almost always because something is not working |
| Arrival intent | **Task** — fix or get something |
| Tech comfort | Medium. Knows "raise a ticket", not "incident vs service request" |
| Goals | Get back to work in the fewest steps; know when it will be resolved |
| Pain points | Doesn't know which card to click (incident? request?); ticket disappears into a black hole; re-explains the same issue to the agent; forgets her password on the worst possible day |
| Quote | *"I don't care what category it is, my VPN is not connecting and I have a client call in 20 minutes."* |

**Problem statement:** Priya is an infrequent portal visitor who needs to report a problem without learning ITSM vocabulary because she arrives already frustrated and under time pressure.

**User stories**
- As an employee, I want to type what is wrong and be guided to the right form, so that I don't have to guess between incident and request.
- As an employee, I want to see the status and expected resolution of my open ticket on the home page, so that I don't have to chase the helpdesk.
- As an employee, I want to reset my AD password myself, so that I'm not locked out waiting for support.
- As an employee, I want to know if the thing I'm about to report is already a known outage, so that I don't waste time raising a duplicate.

### Persona IT-2 — Dev, the power requester

| | |
|---|---|
| Role & context | Software engineer, desktop + mobile, office-based |
| Visit frequency | Weekly — access requests, software, hardware, environment issues |
| Arrival intent | **Task** — usually a service request |
| Tech comfort | High. Wants speed, keyboard, no hand-holding |
| Goals | Request access to tools/repos/environments quickly; track many open items at once |
| Pain points | Catalogue search is poor; same access request has 4 fields he fills every time; approvals sit with a manager who doesn't know they're pending; can't see his assigned assets to quote a serial number |
| Quote | *"I have five tickets open and I need to know which one is actually moving."* |

**Problem statement:** Dev is a frequent, capable requester who needs a fast catalogue and a dense status view because he treats the portal as a work queue, not a help desk.

**User stories**
- As a frequent requester, I want catalogue search with recent/favourite items, so that repeat requests take seconds.
- As a frequent requester, I want my open requests listed with stage and last update, so that I can see what is stuck.
- As an asset holder, I want to see my assigned laptop, monitor and licences, so that I can reference them in a request or report a fault against the right CI.

### IT use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| IT-U1 | Report something broken | App/device/network failure | Search, Report incident, Outage strip, KB suggestion | High | Ticket created in < 2 min, or deflected to known outage / article |
| IT-U2 | Request a service or access | Needs software, hardware, access | Request a service, catalogue search | High | Correct catalogue item found first try |
| IT-U3 | Check status of my ticket | Waiting, anxious, follow-up | My open requests | High | User doesn't call the helpdesk |
| IT-U4 | Reset password / unlock account | Locked out | AD self-service | Medium, spiky | No ticket raised |
| IT-U5 | Find a how-to | Wants to self-serve (VPN setup, MFA) | Knowledge, Most-read | Medium | Article read, no ticket |
| IT-U6 | See my assets & CIs | Reporting a fault, audit, offboarding | My assets & CIs | Low | Serial/CI auto-attached to ticket |
| IT-U7 | Approve someone's request | Manager notification | Pending approvals | Medium (managers) | Approval < 1 day |
| IT-U8 | Read a notice | Planned maintenance, policy | Announcements | Low | Fewer "is X down?" tickets |

### Primary journey — IT-U1 (Priya, VPN failure)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens portal on laptop (or phone if VPN is the issue) | Stressed | Outage strip: "VPN degraded since 09:10 — ETA 10:00" ends the journey here |
| 2 | Types "VPN not connecting" in search | Hopeful | Intent search offers *Report incident* + top article |
| 3 | Fills form; category pre-filled | Relieved | Impact/urgency inferred, not asked |
| 4 | Returns later to check | Impatient | My open requests shows stage + ETA |

**Template implication:** Action-first. Search and outage strip above the hero. Assets & CIs stay (Dev needs them) but sit in row 2.

---

## 3. HR

### Persona HR-1 — Meera, the employee with a life event

| | |
|---|---|
| Role & context | Marketing manager, 6 years in the company, expecting a child |
| Visit frequency | A few times a year, clustered around events (leave, benefits enrolment, appraisal) |
| Arrival intent | **Information** — "what is the policy / what am I entitled to / when is the deadline" |
| Tech comfort | Medium; expects consumer-grade clarity |
| Goals | Understand the maternity policy, apply for leave, get an HR letter for a bank, know the holiday list |
| Pain points | Policy PDF is 40 pages and outdated; doesn't know whether to email HR or raise a ticket; sees "Report an incident" and "My assets & CIs" and assumes she's on the IT page; asks a colleague instead |
| Quote | *"I just want to know how many weeks I get and what I need to submit. Why is this so hard to find?"* |

**Problem statement:** Meera is an occasional visitor with a personal, sometimes sensitive question who needs answers before forms because she is looking for information, not raising a "case".

**User stories**
- As an employee, I want the most-read policies and the current announcements on the front page, so that I find answers without asking anyone.
- As an employee, I want to request leave or a letter in two clicks, so that routine HR tasks feel routine.
- As an employee, I want my HR cases to be private on the home page (no subject visible), so that a colleague glancing at my screen learns nothing.
- As an employee, I want the holiday calendar and enrolment deadlines visible, so that I never miss a window.

### Persona HR-2 — Rohan, the new joiner (first 30 days)

| | |
|---|---|
| Role & context | Just joined, laptop arrived yesterday, doesn't know anyone's name |
| Visit frequency | Daily in week 1, then drops sharply |
| Arrival intent | **Guided task** — "what do I need to do next?" |
| Tech comfort | High, but zero organisational knowledge |
| Goals | Complete onboarding tasks, submit documents, get ID card / access / payroll set up, learn where things are |
| Pain points | Instructions arrive across email, chat, and a PDF; no single checklist; doesn't know what's mandatory; afraid to raise a "ticket" for a simple question |
| Quote | *"Is there one place that just tells me what's left?"* |

**Problem statement:** Rohan is a new joiner who needs a single guided checklist because his first-week questions are predictable and the answers are scattered.

**User stories**
- As a new joiner, I want an onboarding journey card with my remaining tasks, so that I know exactly what is left.
- As a new joiner, I want quick links to payroll, LMS and attendance, so that I don't hunt for URLs.
- As a new joiner, I want to ask HR a question without choosing a category, so that a simple question stays simple.

### Persona HR-3 — Anjali, the people manager

| | |
|---|---|
| Role & context | Team lead of 12, hybrid |
| Visit frequency | Weekly — approvals and team questions |
| Arrival intent | **Status** — "what's waiting on me?" |
| Goals | Approve leave and timesheets fast; raise requests on behalf of team members; know policy answers before her team asks |
| Pain points | Approvals buried in email; approving from mobile is painful; can't see team leave calendar in one place |

**User stories**
- As a manager, I want pending leave/timesheet approvals on my home page with one-click approve, so that my team isn't blocked.
- As a manager, I want to raise a request on behalf of a team member, so that onboarding and exits don't wait on them.

### HR use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| HR-U1 | Find a policy answer | Life event, curiosity, rumour | Search, Policies card, Most-read policies | High | Answer found without a case |
| HR-U2 | Apply for leave / request a letter | Planned absence, bank/visa need | Request leave / letter | High | Two-click submission |
| HR-U3 | Ask HR a question | Anything else | Ask HR | Medium | No category selection required |
| HR-U4 | Complete onboarding | Joining | Onboarding journey, Quick links | Low volume, high importance | All mandatory tasks done in week 1 |
| HR-U5 | Check announcements & deadlines | Enrolment, appraisal, holidays | Announcements, Holidays & events | Medium, seasonal spikes | Zero missed enrolment windows |
| HR-U6 | Track my case | Waiting on HR | My cases (privacy-safe) | Medium | No follow-up email |
| HR-U7 | Approve team requests | Manager notification | Pending approvals (managers only) | High for managers | Approvals < 1 day |
| HR-U8 | Offboarding | Resignation | Offboarding journey | Low | Clearance completed on time |

### Primary journey — HR-U1 → HR-U2 (Meera, maternity)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens HR tab; sees announcements + most-read policies | Reassured she's in the right place | Info-first layout confirms context immediately |
| 2 | Clicks "Maternity policy" in most-read | Curious | Article shows entitlement + "Apply" CTA |
| 3 | Applies for leave from the article | Confident | Form pre-filled with leave type |
| 4 | Later checks "My cases" | Private | Card shows status, hides subject |

**Template implication:** Info-first. Announcements, calendar and most-read policies above the fold. Assets & CIs and AD self-service removed. "My open requests" becomes "My cases" with subject hidden. Approvals role-conditional.

---

## 4. Finance

### Persona FIN-1 — Karan, the expense claimant

| | |
|---|---|
| Role & context | Field sales, travels 10 days a month, mostly on mobile |
| Visit frequency | Weekly (submit), then several times (check) |
| Arrival intent | **Status** — "has my reimbursement been paid?" |
| Tech comfort | Medium; hates re-typing |
| Goals | Submit expenses before the cut-off, get paid on time, know where a claim is stuck |
| Pain points | Misses month-end cut-off because it's in an email; claim rejected for a missing receipt after 5 days of silence; can't tell whether it's with his manager or with finance |
| Quote | *"Just tell me: is it approved, and when does the money land?"* |

**Problem statement:** Karan is a deadline-driven submitter who needs visibility of stage and payout date because for him the portal is about money and timing, not support.

**User stories**
- As a claimant, I want the submission deadline visible on the home page, so that I never miss a cut-off.
- As a claimant, I want my claims listed with amount, stage and expected payout, so that I stop emailing finance.
- As a claimant, I want to submit an expense from my phone with a photo, so that I do it the same day.

### Persona FIN-2 — Sunita, the approving budget owner

| | |
|---|---|
| Role & context | Department head, approves expenses, POs and budget requests for 40 people |
| Visit frequency | Daily during close; otherwise a few times a week |
| Arrival intent | **Status** — "what's waiting on me, and how much?" |
| Goals | Approve fast without errors; see amount, requester and justification without opening each item; spot anomalies |
| Pain points | Approval emails without amounts; has to open each request; no batch approve; audit asks her to justify decisions she made from a phone six months ago |
| Quote | *"I'll approve 30 items in a row if you show me the amount and the reason on the same line."* |

**Problem statement:** Sunita is a high-volume approver who needs amount and justification at a glance because approval speed, not request creation, is the throughput bottleneck.

**User stories**
- As an approver, I want pending approvals with amount, requester and one-click approve at the top of my page, so that I clear them in one sitting.
- As an approver, I want the approval to record my reason when I reject, so that audit is painless.

### Persona FIN-3 — Vikram, the vendor / AP coordinator

| | |
|---|---|
| Role & context | Procurement coordinator liaising with vendors and AP |
| Visit frequency | Daily |
| Arrival intent | **Task + status** — raise PO/invoice queries, track them by number |
| Goals | Look up a PO or invoice by number; onboard a vendor; know close dates |
| Pain points | Vendors ask "where's my payment?" and he has no reference-number lookup; onboarding forms differ by entity |

**User stories**
- As a coordinator, I want to search a request by PO or invoice number, so that I answer vendors in seconds.
- As a coordinator, I want a vendor onboarding request with the right entity's fields, so that it isn't bounced back.

### Finance use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| FIN-U1 | Submit expense / reimbursement | Travel, purchase | Submit expense | High | Submitted before cut-off, first-time-right |
| FIN-U2 | Approve expenses / POs | Notification | Pending approvals (amount variant) | High | Approvals < 24h, batch capable |
| FIN-U3 | Track claim status & payout | Waiting for money | My requests (amount + stage) | High | No status emails to finance |
| FIN-U4 | Query an invoice / PO | Vendor chases | Invoice / PO query, Track by number | Medium | Answered with reference in one search |
| FIN-U5 | Check deadlines | Month-end, FY close | Deadline strip, Deadline calendar | High, cyclical | Zero late submissions |
| FIN-U6 | Vendor onboarding / budget request | New supplier, new initiative | Vendor / budget request | Low | No bounce for missing fields |
| FIN-U7 | Read finance policy | Travel rules, limits | Finance policies | Low–medium | Fewer rejected claims |

### Primary journey — FIN-U2 (Sunita, month-end)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens portal on 27th; deadline strip says "Close: 28 Sep" | Alert | Status-first: approvals are row 1 |
| 2 | Sees 23 pending with amount + requester | In control | Sort by amount, flag anomalies |
| 3 | Approves 20 inline, opens 3 | Efficient | Reject requires a reason |
| 4 | Done in 10 minutes | Relieved | No email trail needed |

**Template implication:** Status-first. Pending approvals (with amount) and My requests (with amount) on row 1; action cards row 2. Deadline strip driven by calendar. Assets & CIs and AD self-service removed; KB folded into "Finance policies".

---

## 5. Banking (vertical overlay)

Requesters are **bank employees** — branch staff, operations, back-office — not customers.

### Persona BNK-1 — Farhan, the branch operations officer

| | |
|---|---|
| Role & context | Branch floor, shared desktop, customers queueing in front of him |
| Visit frequency | Weekly; daily when something is down |
| Arrival intent | **"Something is broken and a customer is waiting"** |
| Tech comfort | Medium; knows the bank's systems, not IT terms |
| Goals | Report a core-banking / ATM / POS issue with the right impact so it gets priority; know if it's already known; get a workaround |
| Pain points | Reports "system slow" and gets a P4; doesn't know if head office already knows; ATM outside the branch is "his" CI but he can't see it; has to call three numbers to escalate |
| Quote | *"There are twelve customers in the queue. I need to know: is this just my branch, or everyone?"* |

**Problem statement:** Farhan is a customer-facing branch officer who needs to know system status before reporting, and to report with business impact rather than technical category, because every minute of downtime is visible to customers.

**User stories**
- As a branch officer, I want to see core banking, payments, ATM and branch app status at the top of the page, so that I know whether to report or wait.
- As a branch officer, I want to select impact (branch / ATM / customer-facing) instead of a technical category, so that priority reflects reality.
- As a branch officer, I want my branch's ATMs and POS terminals listed under my assets, so that I can report against the right one.
- As a branch officer, I want an escalation matrix with SLAs, so that I know whom to call when the SLA lapses.

### Persona BNK-2 — Neha, the back-office access requester

| | |
|---|---|
| Role & context | Operations analyst; needs role-based access to multiple systems |
| Visit frequency | Monthly (access), daily (approvals, if a maker/checker) |
| Arrival intent | **Task** — request or change system access |
| Goals | Get the right role approved within compliance rules; keep an audit trail |
| Pain points | Access requests bounce for segregation-of-duties conflicts after a week; doesn't know the required justification format; regulatory circulars arrive by email and get lost |
| Quote | *"Tell me before I submit that this role conflicts with the one I already have."* |

**User stories**
- As an analyst, I want the access request to check segregation-of-duties before submission, so that it isn't rejected a week later.
- As an analyst, I want regulatory circulars in one place on the portal, so that I can find the current one.

### Persona BNK-3 — Imran, the security-conscious employee

| | |
|---|---|
| Role & context | Any employee who receives a suspicious email |
| Visit frequency | Rare, but time-critical |
| Arrival intent | **Report** — fast, low-friction |
| Goals | Report phishing in under a minute; know it was received |
| Pain points | Reporting requires a form with 8 fields; unsure whether it's "IT" or "security" |

**User stories**
- As an employee, I want a one-click "Report phishing / security" card, so that reporting takes less effort than ignoring it.

### Banking use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| BNK-U1 | Check system status before reporting | Anything slow/down | System status strip | Very high | Duplicate incidents drop |
| BNK-U2 | Report an incident with business impact | Outage at branch/ATM/POS | Report incident (impact selector) | High | P1/P2 correctly assigned |
| BNK-U3 | Request system access | New role, transfer | Request access (SoD-checked) | Medium | No SoD bounce |
| BNK-U4 | Approve access with justification | Maker/checker | Pending approvals (access) | Medium | Audit-ready trail |
| BNK-U5 | Report phishing / security event | Suspicious email | Report phishing | Low, critical | Report < 1 min |
| BNK-U6 | Find a circular / compliance doc | Regulatory change | Circulars & notices, Compliance KB | Medium | Current version found |
| BNK-U7 | Escalate a breached SLA | Ticket stuck | Escalation matrix | Low | Right person called first |
| BNK-U8 | Know the change freeze | Quarter-end, festivals | Change-freeze calendar | Low, cyclical | No change raised in freeze |

### Primary journey — BNK-U1 → BNK-U2 (Farhan, core banking slow)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens portal; status strip shows Core banking ● amber | Informed | Journey may end here: "Known issue, ETA 11:30" |
| 2 | If not known, clicks Report incident | Urgent | Impact selector: "Branch — customers affected" |
| 3 | Picks affected CI from "My assets" (Branch ATM 02) | Precise | CI pre-attached |
| 4 | Sees SLA and escalation contact on confirmation | In control | Escalation matrix |

**Template implication:** Availability-first overlay. Status strip always on top. Incident card leads with impact. Assets & CIs kept and elevated. Contact-us becomes an escalation matrix. Announcements relabelled circulars.

---

## 6. Government

Two distinct requester populations. The citizen variant is the differentiating template; the internal variant is IT-baseline plus records and circulars.

### Persona GOV-1 — Lakshmi, the citizen applicant

| | |
|---|---|
| Role & context | 52, applying for a certificate; low-end Android phone, patchy data; regional language preferred |
| Visit frequency | Once or twice a year; each time is a new experience |
| Arrival intent | **Status** — "what happened to my application?" — or **task** — apply |
| Tech comfort | Low. Reads forms slowly; fears making a mistake she can't undo |
| Goals | Apply correctly the first time; know the status without visiting the office; know which documents are needed |
| Pain points | Doesn't know which department; English-only interface; login required just to check status; "asset & CI" and "approvals" widgets are meaningless; no phone number to call |
| Quote | *"I have the reference number on a slip. I just want to know if it's ready."* |

**Problem statement:** Lakshmi is a first-time, low-tech-comfort citizen who needs to track and apply without an account, in her language, on a small screen, because every extra step means a trip to the office.

**User stories**
- As a citizen, I want to enter my reference number and see status without logging in, so that I don't need to remember credentials.
- As a citizen, I want to switch language on the first screen, so that I can read everything.
- As a citizen, I want services grouped by what I need (certificates, payments, licences), not by department, so that I don't need to know the org chart.
- As a citizen, I want the helpline and nearest office visible, so that I have a human fallback.

### Persona GOV-2 — Ramesh, the grievance raiser

| | |
|---|---|
| Role & context | Resident reporting a civic issue (street light, water, tax discrepancy) |
| Visit frequency | Occasional; emotionally charged |
| Arrival intent | **Complaint** — wants acknowledgement and a deadline |
| Goals | Log the grievance with a photo/location; know the statutory response time; escalate if ignored |
| Pain points | Grievance vanishes; no acknowledgement number; no idea whom it went to or when to expect a reply |

**User stories**
- As a resident, I want an acknowledgement number and a response deadline immediately, so that I can hold the office accountable.
- As a resident, I want to see escalation timelines, so that I know when I can escalate.

### Persona GOV-3 — Suresh, the department clerk (internal)

| | |
|---|---|
| Role & context | Government office employee; desktop; shared printers and file systems |
| Visit frequency | Weekly |
| Arrival intent | **Task** — IT issue, records/file-movement request, circular lookup |
| Goals | Get a printer fixed; request a file from records; find the latest office order |
| Pain points | Circulars circulated on paper; file-movement requests via register |

**User stories**
- As a clerk, I want a records / file-movement request card, so that I don't use the paper register.
- As a clerk, I want current circulars and office orders on the portal, so that I stop asking colleagues.

### Government use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| GOV-U1 | Track application by reference (no login) | Waiting | Track by reference no. | Very high | Office footfall for status drops |
| GOV-U2 | Apply for a service | Life event, legal need | Apply for a service, Service catalogue by category | High | First-time-right applications |
| GOV-U3 | Raise a grievance | Civic issue | Raise a grievance, Escalation timelines | Medium | Acknowledgement + deadline shown |
| GOV-U4 | Read a public notice / tender | Announcement | Notices & tenders strip | Medium | Notices found without PDF hunting |
| GOV-U5 | Find how to apply / FAQ | Before applying | Public info / FAQ, How-to guides | High | Fewer incomplete applications |
| GOV-U6 | Switch language / accessibility | First screen | Language switcher, a11y mode | Very high | Completion rate parity across languages |
| GOV-U7 | Find office / helpline | Needs a human | Office & helpline locator | Medium | Correct office, first visit |
| GOV-U8 | Internal: records request / circulars | Office work | Records request card, Circulars | Medium (internal) | Paper register retired |

### Primary journey — GOV-U1 (Lakshmi, certificate status)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens link on phone; first screen offers language switch | Relieved | Language switcher top-left |
| 2 | Sees "Track application" as the largest card | Recognises her need | Hero, double width, no login |
| 3 | Enters reference; sees "Ready for collection at Office B" | Happy | Office locator linked |
| 4 | If not ready: sees expected date and helpline | Reassured | Escalation timelines |

**Template implication:** Status-first citizen template. Anonymous tracking is the hero. Categories over departments. Language and accessibility are template requirements. Approvals, assets & CIs, AD self-service removed.

---

## 7. Healthcare (vertical overlay)

Requesters are **hospital staff** — clinicians, nurses, allied staff, biomedical — not patients.

### Persona HC-1 — Sister Grace, the ward nurse

| | |
|---|---|
| Role & context | 12-hour shift, shared workstation-on-wheels (WoW) and ward tablet; gloves half the time |
| Visit frequency | Several times a week; anything longer than 30 seconds gets abandoned |
| Arrival intent | **"Something is down and it affects patient care"** |
| Tech comfort | Medium; expert in EHR, indifferent to IT |
| Goals | Report an EHR/printer/label-printer/badge issue for her unit fast; know if EHR downtime is planned; find downtime procedures instantly |
| Pain points | Forms ask for asset tags she can't see; urgency defaults to "low"; doesn't know the on-call number for her unit at 2 a.m.; approvals and "my requests" clutter the tablet screen |
| Quote | *"I have a patient waiting. Big buttons, my unit, done."* |

**Problem statement:** Grace is a shift worker on a shared device who needs three or four large, unit-scoped actions because she reports on behalf of the ward, not herself, and under time pressure.

**User stories**
- As a nurse, I want to report a clinical system issue with my unit pre-selected and urgency defaulting high, so that it's routed correctly without me thinking about it.
- As a nurse, I want to see EHR / PACS / LIS status and the downtime procedures link at the top, so that I know what to do when a system is down.
- As a nurse, I want my unit's devices (WoW carts, printers, badge readers) listed, so that I report against the right one from a shared login.
- As a nurse, I want the unit on-call contact visible, so that I can call at night.

### Persona HC-2 — Dr. Aditya, the consultant

| | |
|---|---|
| Role & context | Rotates across two hospitals; needs EHR roles per site; mobile-first |
| Visit frequency | Monthly; spikes on joining/rotation |
| Arrival intent | **Task** — access requests, PACS issues |
| Goals | Get EHR / PACS access for the right site within the day; break-glass when needed; know planned downtimes |
| Pain points | Access requests take a week and lack site context; doesn't know downtime schedule until the night of |

**User stories**
- As a consultant, I want to request EHR access with site and role, including break-glass, so that I can treat patients on day one.
- As a consultant, I want scheduled downtimes shown as the announcement, so that I plan clinics around them.

### Persona HC-3 — Ravi, the biomedical engineer

| | |
|---|---|
| Role & context | Maintains medical devices; both a requester (parts, IT connectivity) and a fulfiller |
| Visit frequency | Daily |
| Arrival intent | **Task + asset** — device faults, calibration, connectivity |
| Goals | Log device issues against the right CI; track vendor tickets; see device inventory per unit |
| Pain points | Devices aren't CIs in the IT system; no link between clinical device and network issue |

**User stories**
- As a biomedical engineer, I want device requests linked to the device CI, so that history and warranty are one click away.

### Healthcare use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| HC-U1 | Check clinical system status / downtime procedures | Anything wrong on ward | System status strip | Very high | Correct downtime procedure followed |
| HC-U2 | Report clinical system issue | EHR, printer, label, badge | Report clinical issue (urgency high, unit picker) | High | Reported < 60 s from tablet |
| HC-U3 | Request device / biomedical service | Device fault, new device | Request device / biomedical | Medium | Linked to device CI |
| HC-U4 | Request EHR / PACS access | Joining, rotation, break-glass | Request EHR access | Medium | Same-day access |
| HC-U5 | Know scheduled downtimes | Planning clinics | Scheduled downtimes | Medium | No surprise downtime |
| HC-U6 | Report against unit device | Shared login | My devices (unit-scoped) | High | Correct CI attached |
| HC-U7 | Reach unit on-call | Night shift | Unit on-call contact | Low, critical | Right contact first time |
| HC-U8 | Approve (dept heads only) | Notification | Pending approvals (conditional) | Low | Hidden for clinicians |

### Primary journey — HC-U1 → HC-U2 (Grace, EHR slow at 02:00)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens tablet; status strip: EHR ● amber, "Downtime procedures →" | Knows what to do | Availability-first |
| 2 | Taps "Report clinical system issue"; unit pre-set; urgency high | Fast | Large targets, no typing beyond one line |
| 3 | Picks "WoW cart 4B-02" from My devices | Precise | Unit-scoped assets |
| 4 | Sees unit on-call number on confirmation | Reassured | Contact by unit |

**Template implication:** Availability-first overlay with a tablet/kiosk variant. Status strip + downtime procedures on top. Three to four large action cards. Assets relabelled "My devices", scoped to unit. Approvals hidden for clinicians. Announcements are downtimes only.

---

## 8. Education

Requesters are **students, faculty and administrative staff** of a university, college or school group. Two populations with very different rhythms: students are calendar-driven and mobile-first; faculty are classroom-driven and time-poor.

### Persona EDU-1 — Aarav, the student

| | |
|---|---|
| Role & context | Second-year undergraduate; phone-first; hostel Wi-Fi; deadlines cluster around exams, fees and registration |
| Visit frequency | Weekly during term start and exams; almost never mid-term |
| Arrival intent | **Information / status** — "when is the exam", "did my fee go through", "why can't I log in to the LMS" |
| Tech comfort | High, but zero patience; expects app-like speed |
| Goals | Get LMS/Wi-Fi/ID-card problems fixed; find the academic calendar and exam schedule; track a fee or transcript request; know what's announced today |
| Pain points | Notices are on a physical board and three WhatsApp groups; "Report an incident" and "My assets & CIs" mean nothing to him; doesn't know whether a hostel complaint is IT, facilities or admin; registration window closes without him noticing |
| Quote | *"Just show me today's notices and the exam timetable. Everything else I'll search."* |

**Problem statement:** Aarav is a calendar-driven, mobile-first student who needs notices, dates and a single "report a problem" entry point because his needs are predictable by week of term and he will not learn departmental boundaries.

**User stories**
- As a student, I want today's notices and the academic calendar on the front page, so that I never miss a registration or exam date.
- As a student, I want one "Report a problem" card that routes hostel, IT and admin issues for me, so that I don't have to know who owns what.
- As a student, I want to request a transcript / bonafide / fee receipt in two clicks, so that routine documents are routine.
- As a student, I want quick links to LMS, library and fee portal, so that I stop searching for URLs.

### Persona EDU-2 — Prof. Nandini, the faculty member

| | |
|---|---|
| Role & context | Teaches four sections; lecture hall AV, LMS and the grading system are her tools; 10 minutes between classes |
| Visit frequency | Weekly; spikes at semester start (course setup) and end (grades) |
| Arrival intent | **"Something is broken and a class is waiting"** or **task** (access, room booking, course setup) |
| Tech comfort | Medium; expert in her subject, tolerant of tools only when they work |
| Goals | Get projector/AV fixed *now*; request LMS course shells and TA access; book a lab or room; know when the grading system is down |
| Pain points | Reports "projector in LH-3" and gets asked for an asset tag; LMS access requests for TAs take a week; no visibility of planned system downtime during grade submission week |
| Quote | *"I have 80 students in the hall. I need someone here in five minutes, not a ticket number."* |

**Problem statement:** Nandini is a time-poor instructor who needs location-based, urgent reporting for classroom technology because classroom failures are witnessed by a room full of students.

**User stories**
- As faculty, I want to report a classroom issue by room number with urgency defaulting high during class hours, so that help arrives while the class is running.
- As faculty, I want to request LMS course shells and TA access from one card, so that semester setup takes one visit.
- As faculty, I want scheduled system downtimes shown during grading week, so that I plan submissions around them.

### Persona EDU-3 — Mahesh, the registrar's office staff

| | |
|---|---|
| Role & context | Administrative staff processing admissions, records and fee queries; desktop |
| Visit frequency | Daily |
| Arrival intent | **Task + status** — raise IT/records requests; approve student document requests |
| Goals | Approve or fulfil document requests fast; look up a student request by roll number; publish notices |
| Pain points | Student document requests arrive as emails; no reference number to search by; announcements need IT to publish |

**User stories**
- As registrar staff, I want pending student document requests with roll number and one-click approve, so that I clear them daily.
- As registrar staff, I want to publish a notice to the student portal without raising an IT ticket, so that announcements go out the same day.

### Education use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| EDU-U1 | Read today's notices / academic calendar | Term start, exams, registration | Announcements (notice board), Academic calendar | Very high | Zero missed windows |
| EDU-U2 | Report a problem (IT / hostel / facilities) | Wi-Fi, LMS login, hostel issue | Report a problem (auto-routed) | High | Correct team, no re-routing |
| EDU-U3 | Request a document (transcript, bonafide, receipt) | Application, visa, loan | Request a document | High, seasonal | Two-click submission, tracked |
| EDU-U4 | Report classroom / lab tech issue | AV, projector, lab PCs | Report classroom issue (room-based) | High for faculty | Response during the class |
| EDU-U5 | Request LMS / lab / room access | Semester setup | Request access / course shell | Medium, seasonal | Same-day for TAs |
| EDU-U6 | Track my request | Waiting for document / fix | My requests | High | No visits to the office |
| EDU-U7 | Quick links to LMS, library, fee portal | Daily | Quick links | Very high | Portal becomes the start page |
| EDU-U8 | Approve document / access requests | Registrar, HoD | Pending approvals (staff only) | Medium | Cleared daily |
| EDU-U9 | Know planned downtime | Grading, registration weeks | Scheduled downtimes | Low, critical timing | No downtime surprises |

### Primary journey — EDU-U1 → EDU-U3 (Aarav, transcript for an exchange application)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Opens portal on phone; notice board shows "Exchange applications close 15 Oct" | Alert | Info-first, calendar strip |
| 2 | Taps "Request a document"; picks Transcript | Easy | Two-click, fee auto-calculated |
| 3 | Checks "My requests" two days later | Impatient | Stage + collection date shown |
| 4 | Quick link to LMS to upload it | Done | Portal as start page |

**Template implication:** Info-first, calendar-driven — closest to HR. Notice board and academic calendar above the fold; quick links prominent. Action cards: Report a problem, Request a document, Request access / course shell, Knowledge (student handbook, how-tos). Faculty get a room-based classroom-issue card with urgency defaulting high in class hours. Assets & CIs removed for students (optionally "My loaned devices" if the institution issues laptops); AD self-service kept (password resets are the top ticket in education). Approvals staff-only.

---

## 9. Manufacturing

Requesters are **plant employees** — shop-floor operators, maintenance technicians, supervisors and plant office staff. The plant runs in shifts; most requesters do not sit at a desk; downtime is measured in lost output.

### Persona MFG-1 — Bhavesh, the shop-floor operator

| | |
|---|---|
| Role & context | Runs a packaging line; shared kiosk or rugged tablet at the line; gloves, noise, 8-hour shift; regional language preferred |
| Visit frequency | Every shift if something stops; otherwise rarely |
| Arrival intent | **"The line / machine / HMI has stopped"** |
| Tech comfort | Low–medium; knows machines, not IT categories; reads short text only |
| Goals | Report a machine, HMI, scanner or printer stoppage against his line in seconds; know if maintenance already knows; see shift notices |
| Pain points | Ticket form asks for an asset tag he can't read; has to walk to the supervisor's PC; doesn't know if the issue is IT (scanner, HMI) or maintenance (machine); English-only forms |
| Quote | *"Line 3 is stopped. I need to press one button and get back to it."* |

**Problem statement:** Bhavesh is a shift worker on a shared line-side device who needs a one-tap, line-scoped stoppage report in his language because every minute the line is down is counted.

**User stories**
- As an operator, I want to report a stoppage against my line with one tap, so that maintenance or IT is notified before I've finished explaining.
- As an operator, I want the machines, HMIs and scanners at my station listed under "My station", so that I pick, not type.
- As an operator, I want the portal in my language on the line kiosk, so that I don't skip it.
- As an operator, I want shift notices and safety alerts on the first screen, so that I see them at handover.

### Persona MFG-2 — Sanjay, the maintenance technician

| | |
|---|---|
| Role & context | Mechanical/electrical maintenance; walks the plant; phone + tablet; both a requester (spares, IT/OT connectivity, tools) and a fulfiller |
| Visit frequency | Daily |
| Arrival intent | **Task + asset** — request spares, report OT/IT connectivity issues on PLCs and networks, log preventive maintenance |
| Goals | Raise a spare-part or tool request against a machine CI; see open work for his area; know planned line shutdowns |
| Pain points | Machine and PLC aren't CIs in the IT system, so history is lost; spare requests by paper indent; no view of the plant shutdown calendar |
| Quote | *"Give me the machine's history and its open tickets on one screen and I'll fix it faster than anyone."* |

**User stories**
- As a technician, I want to request spares against a machine CI, so that history, warranty and vendor are one click away.
- As a technician, I want the planned shutdown / PM calendar on the portal, so that I schedule work around it.

### Persona MFG-3 — Kavita, the shift supervisor

| | |
|---|---|
| Role & context | Owns two lines and 30 operators per shift; desk PC + tablet on the floor |
| Visit frequency | Every shift |
| Arrival intent | **Status** — "what's open on my lines and what's waiting on me?" |
| Goals | See open stoppages by line; approve spares/overtime/access requests; report safety incidents; raise on behalf of operators |
| Pain points | Approvals by email; stoppages reported verbally and lost; safety near-misses under-reported because the form is long |
| Quote | *"At handover I need to see every open issue on my lines in one list."* |

**User stories**
- As a supervisor, I want open requests filtered to my lines, so that handover takes one screen.
- As a supervisor, I want a one-tap safety incident / near-miss card, so that reporting is easier than not reporting.
- As a supervisor, I want to raise a request on behalf of an operator, so that the line doesn't wait for a login.

### Persona MFG-4 — Deepak, the plant office employee

| | |
|---|---|
| Role & context | Planning / quality / stores staff; desktop; behaves like Priya (IT-1) with plant-specific needs |
| Visit frequency | Weekly |
| Arrival intent | **Task** — ERP/MES access, laptop issues, facility requests |
| Goals | Request ERP/MES roles; get IT issues fixed; book a meeting room or a gate pass |
| Pain points | ERP access requests bounce for missing plant/cost-centre; gate-pass and visitor requests are on paper |

**User stories**
- As an office employee, I want ERP/MES access requests with plant and cost centre pre-filled, so that they aren't bounced.
- As an office employee, I want gate-pass and visitor requests on the portal, so that paper forms go away.

### Manufacturing use cases

| ID | Use case | Trigger | Widgets touched | Frequency | Success looks like |
|---|---|---|---|---|---|
| MFG-U1 | Check line / system status before reporting | Anything stopped | Line & system status strip (MES, ERP, network, lines) | Very high | Duplicate reports drop |
| MFG-U2 | Report a stoppage (machine / HMI / scanner) | Line stops | Report stoppage (line & shift pre-set) | High | Reported < 30 s from kiosk |
| MFG-U3 | Request spares / maintenance | Fault, PM due | Request maintenance / spares (against machine CI) | High | Linked to CI, paper indent retired |
| MFG-U4 | Report a safety incident / near-miss | Injury, hazard | Report safety incident | Low, critical | Near-miss reporting rate rises |
| MFG-U5 | Read shift notices / safety alerts | Handover | Shift notices strip | Every shift | Seen at handover |
| MFG-U6 | See my station / line assets | Reporting from shared login | My station (line-scoped assets) | High | Correct CI attached |
| MFG-U7 | Approve spares / overtime / access | Supervisor notification | Pending approvals (supervisors) | High for supervisors | Approvals within shift |
| MFG-U8 | Request ERP / MES access | New role, transfer | Request access (plant + cost centre) | Medium | No bounce |
| MFG-U9 | Know planned shutdown / PM calendar | Planning work | Shutdown & PM calendar | Medium | Work scheduled around it |
| MFG-U10 | Gate pass / visitor / facility request | Vendor visit, contractor | Facility request | Medium | Paper retired |

### Primary journey — MFG-U1 → MFG-U2 (Bhavesh, Line 3 scanner failure)

| Step | Action | Feeling | Portal opportunity |
|---|---|---|---|
| 1 | Taps line kiosk; status strip shows Line 3 ● red, "Maintenance notified 14:02" | Relieved | Journey ends here if already known |
| 2 | If not known, taps "Report stoppage"; line and shift pre-set | Fast | Language switch on kiosk |
| 3 | Picks "Scanner S3-02" from My station | Precise | Line-scoped assets |
| 4 | Sees "Technician: Sanjay, ETA 10 min" | Back to work | Assignment shown on confirmation |

**Template implication:** Availability-first — closest to Healthcare, with a kiosk variant. Line & system status strip on top. Action cards: Report stoppage, Request maintenance / spares, Report safety incident, Plant knowledge (SOPs, work instructions). Assets & CIs kept and relabelled "My station", scoped to line; machines, HMIs and PLCs must exist as CIs for this to work. Announcements become shift notices and safety alerts. Approvals supervisor-only. Language switch is a requirement on the floor. AD self-service kept for office staff, hidden on kiosk.

---

## 10. Cross-industry personas

### X-1 — The manager / approver (all industries)

Appears in IT (access), HR (leave, timesheets), Finance (expenses, POs), Banking (access, maker/checker), Healthcare (department heads), Education (registrar, HoD), Manufacturing (shift supervisors).

- Arrival intent is always **status**: "what's waiting on me?"
- Needs: amount / justification at a glance, one-click approve, reason on reject, mobile approval.
- Template rule: **Pending approvals is role-conditional everywhere except IT and Finance**, where it is always on. Where shown, it carries the context that industry needs (amount in Finance, justification in Banking).

### X-2 — The portal admin (customer-side)

- Not a requester, but the person the templates are *for*. Wants relevance on day one without editor work, and freedom to tweak afterwards.
- Needs: pick template + overlay at onboarding; preview; ability to relabel widgets; role conditions without scripting.
- Template rule: every template is a preset, never a lock.

### X-3 — The new joiner (all industries)

- First-week visitor with predictable questions. Handled by the HR onboarding journey and quick links; other departments inherit "most-read" as the safety net.

---

## 11. Persona → template mapping

| Template | Primary persona | Secondary personas | Arrival intent → top row | Removed for these personas |
|---|---|---|---|---|
| IT (baseline) | Priya (everyday employee) | Dev, X-1 | Task → action cards + outage strip | — |
| HR | Meera (life event) | Rohan (new joiner), Anjali (manager) | Information → announcements, calendar, most-read policies | Assets & CIs, AD self-service |
| Finance | Sunita (approver) | Karan (claimant), Vikram (AP) | Status → approvals + requests with amount | Assets & CIs, AD self-service; KB demoted |
| Banking overlay | Farhan (branch ops) | Neha (access), Imran (security) | Availability → status strip, impact-led incident | Nothing; assets elevated |
| Government (citizen) | Lakshmi (applicant) | Ramesh (grievance) | Status → anonymous tracking, categories | Approvals, assets & CIs, AD self-service |
| Government (internal) | Suresh (clerk) | X-1 | Task → IT baseline + records + circulars | — |
| Healthcare overlay | Grace (ward nurse) | Dr. Aditya, Ravi | Availability → status strip + downtime procedures | Approvals (clinicians); most-read folded |
| Education | Aarav (student) | Prof. Nandini, Mahesh | Information → notice board, academic calendar, quick links | Assets & CIs (students); approvals staff-only |
| Manufacturing | Bhavesh (operator) | Sanjay, Kavita, Deepak | Availability → line/system status strip, one-tap stoppage | Approvals (operators); AD self-service on kiosk |

---

## 12. Hypotheses to validate

Each template rests on one or two hypotheses. Validate with two customers per industry (30-minute interviews with 3–5 requesters each, plus one admin) before high-fidelity design.

| Industry | Hypothesis (we believe…) | Evidence that would confirm | Evidence that would refute |
|---|---|---|---|
| IT | An outage strip above the hero reduces duplicate incidents | Duplicate incident rate drops in customers with a status widget | Users don't notice it; duplicates unchanged |
| HR | Employees arrive for information more often than to raise cases | KB/policy views exceed case creation by 3:1+ | Case creation dominates |
| HR | Hiding subject on "My cases" matters | Requesters mention privacy unprompted | No one cares; it just adds clicks |
| Finance | Approval throughput, not submission, is the bottleneck | Median approval time > median submission time | Approvals are already fast |
| Finance | Deadlines drive visit timing | Visits spike 2–3 days before close | Visits are flat |
| Banking | Branch staff check status before reporting if it's visible | "Is it just us?" calls drop | Staff still call first |
| Banking | Impact selector beats category selection | P1/P2 accuracy improves | Staff over-select "customer-facing" |
| Government | A meaningful share of visitors will not log in | Anonymous tracking usage is high | Everyone logs in anyway |
| Government | Language switch changes completion rate | Completion parity across languages | No measurable difference |
| Healthcare | Nurses abandon anything over ~30 seconds on a shared tablet | Form abandonment correlates with length | Nurses complete long forms |
| Healthcare | Unit-scoped assets are essential on shared logins | Wrong-CI rate drops | Nurses skip the CI field regardless |
| Education | Student visits are driven by the academic calendar | Visits spike at registration, exams and fee windows | Visits are flat across the term |
| Education | One auto-routed "Report a problem" card beats separate IT / hostel / admin cards | Re-routing rate drops | Students still pick wrong or abandon |
| Manufacturing | Operators will use a line kiosk if reporting is one tap | Stoppage tickets from kiosk exceed verbal reports | Operators still walk to the supervisor |
| Manufacturing | Machines / HMIs / PLCs as CIs is a precondition, not a nice-to-have | Wrong-asset rate drops once CIs exist | Operators pick the line, ignore the machine |

**Research questions to ask every requester (any industry)**
1. When did you last open the portal, and why? (arrival intent)
2. What did you do first? What did you ignore? (placement)
3. Which cards on this page mean nothing to you? (removal candidates)
4. What did you do when you couldn't find what you needed? (fallback → contact-us design)
5. What device were you on, and where were you physically? (context)

---

*Next step: run the validation plan for Phase 1 industries (IT, Banking, Healthcare, Manufacturing — the four availability/action-first templates share the status strip), then convert confirmed personas into Figma persona cards and the template wireframes into high-fidelity layouts.*
