---
name: Course email provider
description: Provider choice for transactional email sent by the course app.
---

All course-app email, including password resets, account verification, and lesson notifications, should use the connected Gmail mailbox. Do not use Resend.

**Why:** The user asked to remove Resend and route all course email through Gmail, avoiding a custom sending domain while keeping course users on the current login system.

**How to apply:** Use the Gmail connector for every course email flow; keep the existing account system and fail explicitly if Gmail delivery fails.