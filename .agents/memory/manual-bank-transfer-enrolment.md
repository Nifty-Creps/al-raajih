---
name: Manual bank-transfer enrolment
description: Product requirement for the public Tuhfatul Atfaal enrolment flow.
---

Show the institute's receiving bank details and the fixed payment reference on the course page. After the student sends the £45 transfer, they can submit their name and email to a prefilled WhatsApp confirmation message. Do not contact the institute to request payment instructions; do not add a payment-provider or WhatsApp API unless the user changes this direction. Staff must verify receipt before confirming the place. The current WhatsApp number is explicitly temporary and must be replaced before publishing.

**Why:** The user wants all payment instructions visible up front to reduce repeated admin replies. WhatsApp should only be used after payment, and the user wants to avoid API setup.

**How to apply:** Keep the message user-controlled: require the student to confirm they sent payment, then open a prefilled confirmation draft for review and sending. Do not label enrolment as paid or confirmed until staff verifies receipt. Ask for the replacement WhatsApp number before publishing.