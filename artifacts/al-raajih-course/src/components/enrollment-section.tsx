import { useState, type FormEvent } from "react";
import { COURSE_WHATSAPP_NUMBER } from "@/lib/course-contact";

const COURSE_FEE = "£45";
const BANK_TRANSFER_DETAILS = [
  { label: "Account name", value: "Ibrahim Q" },
  { label: "Sort code", value: "04-29-09" },
  { label: "Account number", value: "79427154" },
  { label: "Payment reference", value: "Course" },
] as const;

type Errors = { name?: string; email?: string; payment?: string };

export function EnrollmentSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentSent, setPaymentSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  async function copyBankDetails() {
    const details = BANK_TRANSFER_DETAILS.map(
      ({ label, value }) => `${label}: ${value}`,
    ).join("\n");

    try {
      await navigator.clipboard.writeText(details);
      setCopyStatus("Bank transfer details copied.");
    } catch {
      setCopyStatus("Copy unavailable. Select and copy the details above.");
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setFallbackUrl("");

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const nextErrors: Errors = {};

    if (cleanName.length < 2 || cleanName.length > 120) {
      nextErrors.name = "Enter your name (2 to 120 characters).";
    }
    if (
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!paymentSent) {
      nextErrors.payment = "Complete the transfer before contacting the institute.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = (["name", "email", "payment"] as const).find(
        (key) => nextErrors[key],
      );
      if (first) {
        const targetId =
          first === "payment"
            ? "enrollment-payment-sent"
            : `enrollment-${first}`;
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    const message = [
      "Assalamu alaikum, I have sent the £45 bank transfer for Tuhfatul Atfaal.",
      `Full name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      "Amount transferred: £45",
      "Payment reference used: Course",
      "Please verify receipt and confirm my enrolment.",
    ].join("\n");
    const url = new URL(`https://wa.me/${COURSE_WHATSAPP_NUMBER}`);
    url.searchParams.set("text", message);

    const whatsappWindow = window.open(url.toString(), "_blank");
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      setStatus(
        "WhatsApp opened with your payment confirmation. Review the message and tap Send.",
      );
    } else {
      setFallbackUrl(url.toString());
      setStatus(
        "Your browser blocked the new tab. Use the link below to open WhatsApp.",
      );
    }
  }

  const fieldError = (key: keyof Errors) =>
    errors[key]
      ? {
          "aria-invalid": true as const,
          "aria-describedby": `enrollment-${key}-error`,
        }
      : {};

  return (
    <section className="raajih-enquire" id="enrol" aria-labelledby="enrol-title">
      <div className="ei-shell">
        <div className="ei-opening">
          <h2 id="enrol-title">
            Enrol by
            <br />
            <em>bank transfer.</em>
          </h2>
          <p className="ei-lead">
            Use the account details below to pay. Once the transfer is sent,
            notify the institute on WhatsApp.
          </p>
        </div>

        <div className="ei-content">
          <div className="ei-form-panel">
            <div className="ei-bank-panel" aria-labelledby="bank-details-title">
              <div className="ei-bank-heading">
                <div>
                  <span>Course payment</span>
                  <h3 id="bank-details-title">Tuhfatul Atfaal</h3>
                </div>
                <div className="ei-bank-amount">
                  <span>One-time fee</span>
                  <strong>{COURSE_FEE}</strong>
                </div>
              </div>

              <dl className="ei-bank-details">
                {BANK_TRANSFER_DETAILS.map(({ label, value }) => (
                  <div className="ei-bank-row" key={label}>
                    <dt>{label}</dt>
                    <dd>
                      <bdi dir="ltr">{value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="ei-copy-row">
                <button
                  className="ei-copy-details"
                  type="button"
                  onClick={copyBankDetails}
                >
                  Copy transfer details
                </button>
                {copyStatus && (
                  <p className="ei-copy-status" role="status">
                    {copyStatus}
                  </p>
                )}
              </div>
            </div>

            <ol className="ei-payment-steps" aria-label="Transfer steps">
              <li>
                <span>Transfer using the bank details above.</span>
              </li>
              <li>
                <span>Once it’s sent, use the form below to notify the institute.</span>
              </li>
            </ol>

            <form className="ei-form" onSubmit={onSubmit} noValidate>
              <div className="ei-short-fields">
                <div className="ei-field">
                  <label htmlFor="enrollment-name">Full name</label>
                  <input
                    id="enrollment-name"
                    name="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setErrors((current) => ({ ...current, name: undefined }));
                    }}
                    {...fieldError("name")}
                  />
                  {errors.name && (
                    <p className="ei-error" id="enrollment-name-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="ei-field">
                  <label htmlFor="enrollment-email">Email address</label>
                  <input
                    id="enrollment-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrors((current) => ({ ...current, email: undefined }));
                    }}
                    {...fieldError("email")}
                  />
                  {errors.email && (
                    <p className="ei-error" id="enrollment-email-error">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="ei-consent" htmlFor="enrollment-payment-sent">
                  <input
                    id="enrollment-payment-sent"
                    name="paymentSent"
                    type="checkbox"
                    required
                    checked={paymentSent}
                    onChange={(event) => {
                      setPaymentSent(event.target.checked);
                      setErrors((current) => ({
                        ...current,
                        payment: undefined,
                      }));
                      setStatus("");
                      setFallbackUrl("");
                    }}
                    {...fieldError("payment")}
                  />
                  <span>
                    I have sent the bank transfer and am ready to notify the
                    institute.
                  </span>
                </label>
                {errors.payment && (
                  <p className="ei-error" id="enrollment-payment-error">
                    {errors.payment}
                  </p>
                )}
              </div>

              <p className="ei-transfer-note" id="enrollment-note">
                Your name and email appear only in the prefilled WhatsApp
                message. Review it and tap Send; staff will confirm your place
                after verifying receipt.
              </p>

              <div className="ei-submit-row">
                <button
                  type="submit"
                  className="ei-submit"
                  aria-describedby="enrollment-note"
                >
                  <span>Notify the institute on WhatsApp</span>
                </button>
              </div>

              <div className="ei-status-area" aria-live="polite">
                {status && (
                  <p className="ei-whatsapp-status" role="status">
                    {status}
                  </p>
                )}
                {fallbackUrl && (
                  <a
                    className="ei-fallback-link"
                    href={fallbackUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open WhatsApp confirmation
                  </a>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}