# HR Module: Employee and Manager self-service, agreed plan

Agreed on 25 Dec 2026. The mockups so far cover the HR Manager. This plan adds the screens for the employee and the line manager, and the HR changes they need.

## A. Roles and demo setup

- **Role switcher** in the user menu, shown **only on the Dashboard**. Three roles:
  - **Employee:** Sara Ahmed
  - **Manager:** Karim Nour (manages Sara Ahmed, Omar Tarek and Layla Mostafa)
  - **HR:** Hany Ibrahim
- The role you pick applies to the whole site (side menu, pages and Dashboard) until you switch back.
- **Shared data:** sample data stays in the browser session, so what one role does shows up for the others. **Reset sample data** in the user menu restores the samples.
- The Valleysoft kit stays unchanged. Everything new is added from `site.js` and the pages.

## B. Workflows

### Leave request

| Status | Who acts | Actions (in Edit) |
|---|---|---|
| Pending | Manager | **Approve**, **Decline** (asks for a reason). If the request is over balance, approving asks: *Take from next year* or *Unpaid* |
| | Employee | **Withdraw**, which sets the status to Withdrawn |
| Withdrawn | Employee | Change the request and **Resubmit**, which sets it back to Pending |
| Approved | Employee | **Request cancellation**, which sets the status to Cancellation requested (only before the leave starts) |
| Cancellation requested | Manager | **Approve cancellation** sets Cancelled and returns the days; **Decline cancellation** sets it back to Approved |
| Declined / Cancelled | — | No actions |

- **Types:** Regular (21 days a year), Casual (7 days a year), Sick, Unpaid.
  - Sick and Unpaid have no balance, but still need the manager's approval.
  - No attachments. Medical notes go to HR outside the system.
- **Days counted:** Fridays, Saturdays and public holidays are left out.
- **Over balance:** the form warns the employee but still lets them submit. The request carries a flag such as "2 days over balance". *Out of Balance* is no longer a status.
- **Approver:** always the direct manager (from the Organization Chart).
  - When the manager is on leave, requests wait for them. They are not passed up the chain. The request shows "Waiting for Karim Nour, on leave until …".
  - Requests from the CEO, who has no manager, are approved automatically.

### Goal

1. **Draft:** the employee writes it and clicks **Submit**.
2. **Submitted:** the manager clicks **Approve**, or **Return** with a comment, which sends it back to Draft.
3. **Approved:** the goal is locked. While it is still Submitted, the employee can **Withdraw** it back to Draft to change it.
4. **Self-rated:** during the rating window, the employee enters a result %.
5. **Rated:** the manager enters a result %. The manager's rating is final, both numbers stay visible, and the goal closes.

- Goals the manager adds start as Approved.
- After the quarter's deadline, no one can add, edit or submit goals, including the manager.
- There is no maximum number of goals and no weights.

### Letter request

- The employee picks a letter type (only document types with a print template) and a purpose, such as "for the embassy".
- Status is **Requested**. The request appears in HR's Inbox.
- HR clicks **Print letter**, which sets the status to **Printed** and adds the letter to Documents.
- Only HR prints letters and uploads documents. Employees can also ask HR outside the system.

## C. Pages

| Role | Menu |
|---|---|
| Employee | Dashboard · Inbox · My Leaves · My Goals · My Documents (read-only) · My Letter Requests · My Profile (read-only) |
| Manager | All the Employee pages, plus: Team Leaves (approvals) · Team Goals (approve, return, rate, add) · Team Calendar · Team Members (read-only) |
| HR | Current pages, plus: Letter Requests · Settings › Goal Periods · Settings › Public Holidays |

- **My Documents** shows the employee's own file, read-only, with notes such as "Missing: National ID, please bring it to HR".
- **Dashboards:**
  - Employee: balance, pending requests, this quarter's goals, missing documents.
  - Manager: approvals waiting, who is on leave, team probation and contract dates.
  - HR: the current Dashboard.
- **Inbox** for every role. For example, Karim gets "New leave request from Sara" and Sara gets "Your leave was approved".
- **Goal Periods** (HR settings): one row per quarter, with the last day to add goals and the rating window.
- **Public Holidays** (HR settings): used when counting leave days.

## D. Changes to existing HR pages

- **Leaves:** the new statuses and the over-balance flag. Still read-only for HR.
- **Goals:** the new statuses, with both the self-rating and the manager's rating. Still read-only for HR.
- **Leave Balances report:** "Out of balance requests" becomes **Approved over balance**. Extra days are shown as "from next year" or "unpaid".
- **HR Inbox:** new letter requests appear there.

## E. Sample scenarios

- **Sara Ahmed** has a pending Regular request that is 2 days over her balance, waiting for Karim. Her Q4 goals are in different statuses, and the Q4 rating window is open, so she can self-rate.
- **Layla Mostafa** has a pending Casual request and **Omar Tarek** has a submitted goal, both waiting for Karim.
- **Karim Nour is on leave from 20 to 31 Dec 2026** (approved by Mona Hassan), so his team's pending requests show the "waiting" note.
- **Goal periods:**
  - Q4 2026: adding is closed, rating is open.
  - Q1 2027: adding is open until 15 Jan 2027.
- **Public holidays:** Egyptian holidays for 2026 and 2027.

## Decisions log

| Question | Decision |
|---|---|
| How roles are shown | Role switcher in the user menu, on the Dashboard only |
| Leave approver | Direct manager only; requests wait while the manager is away; CEO auto-approved |
| Over-balance request | Warn, allow; the manager chooses *next year* or *unpaid* when approving |
| Cancelling an approved leave | Employee requests it; manager approves or declines |
| Sick leave | Needs the manager's approval; no attachment |
| Goal weights or maximum | None |
| Goal rating | Employee first, then manager; manager's rating is final. If the employee does not rate a goal before the rating window closes, the manager rates it alone (shown as "Employee's rating: Did not rate") |
| Editing a goal | Only as a draft. A submitted goal can be withdrawn back to draft (until the deadline). Approved goals are locked (replaces the earlier "edit sends it back for approval") |
| Edit button on goals | Enabled only when there is something to do: Draft (change, Submit), Submitted (Withdraw), Approved in the rating window (Rate). Otherwise disabled, with the reason as a tooltip. Same idea for the manager (Approve/Return, Rate) |
| Goals added by the manager | Approved straight away |
| After the goal deadline | Everyone is locked |
| Letters and documents | Only HR prints and uploads; employees can request letters |
| Employee documents | Visible to the employee, read-only |
| Changing a sent leave or letter request | Not allowed: the request is locked once sent. A withdrawn leave request can be changed and **resubmitted**; letter requests are sent again as new ones |
| Edit button on leave requests | Enabled for Pending (Withdraw), Withdrawn (change, Resubmit) and Approved leave not yet started (Request cancellation); disabled otherwise, with the reason as a tooltip |
| Withdrawing a letter request | Allowed until HR prints it (new status: Withdrawn) |
| Draft goals | Private to the employee: the manager and HR see a goal only once it is submitted (a returned goal is a draft again) |
| Public holidays | One row per holiday with From and To; the Days column counts working days (no Fridays or Saturdays) |

## Added while building

Details settled during the build, not discussed separately:

- **Balances are per calendar year.** A request counts in the year it starts. Days "taken from next year" come off the following year's balance.
- **Overlapping requests are blocked.** An employee cannot send a request for days already covered by one of their own pending or approved requests.
- **Status**, as built:
  - Leave: Pending, Approved, Declined, Withdrawn, Cancellation requested, Cancelled.
  - Goal: Draft, Submitted, Approved, Self-rated, Rated.
  - Letter request: Requested, Printed, Withdrawn.
- **Pages** (file names):
  - Employee: `MyLeaves.html`, `MyGoals.html`, `MyDocuments.html`, `MyLetters.html`, `MyProfile.html`
  - Manager: `TeamLeaves.html`, `TeamGoals.html`, `TeamCalendar.html`, `MyTeam.html`
  - HR: `LetterRequests.html`, `GoalPeriods.html`, `PublicHolidays.html`
