# W04 Team: Project & Code Review Reports - Canvas Submission (Nick Granados)

> **How to use this file:** Everything below the line is written to paste straight into
> the Canvas text-entry box. Read it once, adjust anything you want, then delete this
> quoted note before submitting. All URLs are real and verified.

---

## 1. Team Meeting

**Team members present:** Nick Granados only. A synchronous meeting was scheduled for our usual time (Thursday, 22:00 BRT / Friday 01:00 UTC) over Microsoft Teams. I joined and waited about 10 minutes, but no other team members connected, so no live meeting took place this week.

**Team leader this week:** Nick Granados.

**Coordination:** With no synchronous meeting, I coordinated the team asynchronously in our Team 15 Microsoft Teams channel. I posted my Week 04 progress and pull request, proposed we standardize on a single shared Supabase project (mine, since the accounts/authentication work is the foundation and the user records live there), shared the brand design-system decisions, and flagged items we need to align on (one shared database, and reconciling shared UI components).

---

## 2. Project Progress

**GitHub repository (public):**
https://github.com/SERDOTTE/priceright

**GitHub Project Board (updated issue statuses):**
https://github.com/users/SERDOTTE/projects/2/views/1

Current board state:
- **Done:** #3 Create and read orders from a simple dashboard (Sunny).
- **In Progress:** #2 Create an account and sign in (Nick) - pull request open for review; #4 Create a pricing sheet and calculate a recommended price (Rodrigo).
- **Todo:** #6 Update order status, #7 Share a quote page, #8 Review cash flow (MVP); #5 Delete records, #9 Drag-and-drop order board (Stretch).

---

## 3. Individual Feature Pull Request

**Pull Request URL:**
https://github.com/SERDOTTE/priceright/pull/11

**One-sentence description:** This pull request implements account creation and sign-in with Supabase Auth (sign up, sign in, and sign out with server-side session handling and a protected dashboard), and establishes the team's brand design system (color tokens, Poppins/Inter typography, and a shared Header and Footer).

---

## 4. W04 Team: Code Review Report

**Pull Request where I submitted my code review comments on a teammate's Sacrament Meeting Planner repository:**
https://github.com/SERDOTTE/sacrament-mettings/pull/1

*(This week's rotation for a team of three is: member #1 reviews #2, #2 reviews #3, #3 reviews #1. By our team-membership numbering (1. Sunny, 2. Nick, 3. Rodrigo), I reviewed Rodrigo's project. I left one improvement suggestion and one positive comment as an inline grouped review, and posted deployment review notes on the Conversation tab: his live Vercel preview was behind Vercel's Deployment Protection, so I reviewed his code directly from the diff.)*
