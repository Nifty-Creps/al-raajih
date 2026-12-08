---
name: Demo staff recovery
description: User wants to retain fake course admin and teacher accounts despite having no access to their inboxes.
---

Keep the fake admin and teacher accounts. Neither account has an accessible email inbox, so the normal email reset flow cannot reach them.

**Why:** The user wants to keep and continue using these demo accounts.

**How to apply:** Use the development-only interactive recovery command for these existing accounts. Do not add a public or production password-reset bypass, and do not ask the user to share passwords in chat.