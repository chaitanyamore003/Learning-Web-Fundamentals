import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { getAppointmentById } from "../../api/appointment.api";
import { getErrorInfo } from "../../api/client.api";

import {
  formatBookingDate,
  formatSlotRange,
  formatDuration,
  formatPrice,
} from "../../utils/booking";

import BrandIcon from "../../components/brand/BrandIcon";

const FOCUS = `
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-brand focus-visible:ring-offset-2
`;

const PRIMARY = `
  ${FOCUS}
  flex min-h-12 items-center justify-center gap-2
  rounded-xl bg-brand px-5 py-3
  text-sm font-semibold !text-white
  transition-colors hover:bg-brand-hover
  motion-reduce:transition-none
`;

const SECONDARY = `
  ${FOCUS}
  flex min-h-12 items-center justify-center gap-2
  rounded-xl border border-line bg-surface px-5 py-3
  text-sm font-semibold !text-ink
  transition-colors hover:border-brand-accent
  hover:bg-brand-soft hover:!text-brand
  motion-reduce:transition-none
`;

const STATUS_LABELS = {
  PENDING_PAYMENT: "Pending payment",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
  EXPIRED: "Expired",
};

const PAYMENT_LABELS = {
  PENDING: "Pending",
  PAID: "Paid",
  EXPIRED: "Expired",
};

function DetailRow({ label, value }) {
  return (
    <div
      className="
      flex items-start justify-between gap-4
      border-b border-line py-3.5 last:border-b-0
    "
    >
      <dt className="shrink-0 text-sm text-muted">{label}</dt>

      <dd
        className="
        min-w-0 break-words text-right
        text-sm font-semibold text-ink
      "
      >
        {value ?? "—"}
      </dd>
    </div>
  );
}

function ConfirmationSkeleton() {
  return (
    <div
      role="status"
      aria-label="Checking appointment confirmation"
      className="
        animate-pulse overflow-hidden rounded-panel
        border border-line bg-surface shadow-soft
        motion-reduce:animate-none
      "
    >
      <div aria-hidden="true" className="flex flex-col items-center gap-4 p-8">
        <div className="h-16 w-16 rounded-full bg-brand-soft" />
        <div className="h-8 w-3/4 max-w-xs rounded-lg bg-line" />
        <div className="h-4 w-4/5 max-w-sm rounded bg-brand-soft" />
      </div>

      <div
        aria-hidden="true"
        className="space-y-5 border-t border-line p-6 sm:p-8"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex justify-between gap-6">
            <div className="h-4 w-24 rounded bg-brand-soft" />
            <div className="h-4 w-32 rounded bg-line" />
          </div>
        ))}

        <div className="h-12 rounded-xl bg-brand-soft" />
      </div>
    </div>
  );
}

function ConfirmationError({ title, description, onRetry }) {
  return (
    <div
      className="
      flex flex-col items-center gap-5 rounded-panel
      border border-line bg-surface p-8
      text-center shadow-soft sm:p-12
    "
    >
      <span
        className="
        flex h-16 w-16 items-center justify-center
        rounded-full bg-brand-soft text-brand
      "
      >
        <BrandIcon name="info" size={30} />
      </span>

      <div className="flex flex-col gap-3">
        <h1
          className="
          font-display !text-2xl !font-extrabold
          !tracking-tight text-ink
        "
        >
          {title}
        </h1>

        <p className="max-w-md text-sm leading-7 text-muted">{description}</p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        {onRetry && (
          <button type="button" onClick={onRetry} className={PRIMARY}>
            Try again
          </button>
        )}

        <Link to="/account" className={onRetry ? SECONDARY : PRIMARY}>
          Go to my account
        </Link>
      </div>
    </div>
  );
}

function getStatusPresentation(appointment) {
  const confirmed =
    appointment.status === "CONFIRMED" &&
    appointment.payment?.status === "PAID";

  if (confirmed) {
    return {
      confirmed: true,
      title: "Your appointment is confirmed!",
      description:
        "Your test payment has been verified successfully. We look forward to welcoming you to Blissora.",
    };
  }

  switch (appointment.status) {
    case "PENDING_PAYMENT":
      return {
        title: "Payment confirmation pending",
        description:
          "Your appointment is not confirmed yet. Check its latest status before attempting another booking.",
      };

    case "EXPIRED":
      return {
        title: "Your reservation has expired",
        description: "This reservation is no longer available.",
      };

    case "CANCELLED":
      return {
        title: "Appointment cancelled",
        description: "This appointment has been cancelled.",
      };

    case "COMPLETED":
      return {
        title: "Appointment completed",
        description: "This appointment has already been completed.",
      };

    case "NO_SHOW":
      return {
        title: "Appointment marked as no-show",
        description: "This appointment is no longer scheduled.",
      };

    default:
      return {
        title: "Confirmation unavailable",
        description:
          "We could not confirm the appointment and payment status. Please check again.",
      };
  }
}

function ConfirmationCard({ appointment, onRefresh }) {
  const presentation = getStatusPresentation(appointment);

  const confirmed = presentation.confirmed === true;

  const staffName = appointment.staff?.user?.name || appointment.staffName;

  const appointmentStatus = STATUS_LABELS[appointment.status] || "Unknown";

  const paymentStatus =
    PAYMENT_LABELS[appointment.payment?.status] || "Unavailable";

  return (
    <article
      className="
      overflow-hidden rounded-panel border border-line
      bg-surface shadow-card
    "
    >
      {/* Confirmation header */}
      <header
        className={[
          "flex flex-col items-center gap-4",
          "border-b border-line p-7 text-center sm:p-10",
          confirmed ? "bg-success-soft" : "bg-brand-soft/60",
        ].join(" ")}
      >
        <div
          className={[
            "flex h-[72px] w-[72px] items-center justify-center",
            "rounded-full border-4 border-white shadow-soft",
            confirmed ? "bg-success text-white" : "bg-surface text-brand",
          ].join(" ")}
        >
          <BrandIcon name={confirmed ? "check" : "info"} size={34} />
        </div>

        <span
          className={[
            "rounded-full px-3 py-1.5",
            "text-xs font-semibold",
            confirmed ? "bg-white text-success" : "bg-surface text-brand",
          ].join(" ")}
        >
          {appointmentStatus}
        </span>

        <h1
          className="
          font-display !text-3xl !font-extrabold
          !tracking-headline !leading-tight
          text-ink sm:!text-4xl
        "
        >
          {presentation.title}
        </h1>

        <p className="max-w-md text-sm leading-7 text-muted">
          {presentation.description}
        </p>
      </header>

      <div className="flex flex-col gap-6 p-5 sm:p-8">
        {/* Appointment reference */}
        <div
          className="
          flex flex-wrap items-center justify-between gap-3
          rounded-xl border border-line bg-canvas p-4
        "
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted">
              Appointment reference
            </span>

            <span
              className="
              font-display text-lg font-extrabold
              tracking-tight text-ink
            "
            >
              #{appointment.id}
            </span>
          </div>

          <span
            className="
            rounded-lg bg-brand-soft px-3 py-1.5
            text-xs font-semibold text-brand
          "
          >
            Razorpay Test Mode
          </span>
        </div>

        {/* Treatment information */}
        <section aria-labelledby="appointment-details-title">
          <h2
            id="appointment-details-title"
            className="
              mb-3 font-display !text-lg
              !font-extrabold text-ink
            "
          >
            Appointment details
          </h2>

          <dl>
            <DetailRow label="Treatment" value={appointment.serviceName} />

            <DetailRow label="Professional" value={staffName} />

            <DetailRow
              label="Date"
              value={formatBookingDate(appointment.startDateTime)}
            />

            <DetailRow
              label="Time (IST)"
              value={formatSlotRange(
                appointment.startDateTime,
                appointment.endDateTime,
              )}
            />

            <DetailRow
              label="Duration"
              value={formatDuration(appointment.durationMinutes)}
            />

            <DetailRow
              label="Payment status"
              value={
                <span
                  className={
                    appointment.payment?.status === "PAID"
                      ? "text-success"
                      : "text-muted"
                  }
                >
                  {paymentStatus}
                </span>
              }
            />
          </dl>
        </section>

        {/* Stored appointment price */}
        <div
          className="
          flex items-center justify-between gap-4
          rounded-xl border border-line bg-brand-soft/60 p-5
        "
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink">
              Appointment amount
            </span>

            <span className="text-xs text-muted">INR · Test Mode</span>
          </div>

          <span
            className="
            font-display text-2xl font-extrabold
            tracking-tight text-brand
          "
          >
            {formatPrice(appointment.price)}
          </span>
        </div>

        {/* Confirmation information */}
        {confirmed && (
          <div
            className="
            flex items-start gap-3 rounded-xl
            border border-line bg-canvas p-4
          "
          >
            <span className="mt-0.5 shrink-0 text-brand">
              <BrandIcon name="info" size={19} />
            </span>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-ink">What's next?</p>

              <p className="text-xs leading-6 text-muted">
                Your booking details are saved in your account. A confirmation
                email will be sent by our booking system.
              </p>
            </div>
          </div>
        )}

        {/* Navigation actions */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/account" className={PRIMARY}>
            Go to my account
            <BrandIcon name="arrow" size={17} />
          </Link>

          {confirmed || appointment.status === "EXPIRED" ? (
            <Link to="/services" className={SECONDARY}>
              Explore treatments
            </Link>
          ) : (
            <button type="button" onClick={onRefresh} className={SECONDARY}>
              Check latest status
            </button>
          )}
        </div>

        <p
          className="
          text-center text-xs !leading-5 text-muted
        "
        >
          This is a demonstration booking using Razorpay Test Mode. No real
          payment has been charged.
        </p>
      </div>
    </article>
  );
}

export default function BookingConfirmationPage() {
  const [searchParams] = useSearchParams();

  const appointmentId = searchParams.get("appointmentId") || "";

  const validId =
    /^[1-9]\d*$/.test(appointmentId) &&
    Number.isSafeInteger(Number(appointmentId));

  const [result, setResult] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const requestKey = JSON.stringify([appointmentId, loadAttempt]);

  const current = result?.key === requestKey ? result : null;

  function refresh() {
    setLoadAttempt((attempt) => attempt + 1);
  }

  useEffect(() => {
    if (!validId) return;

    const controller = new AbortController();

    async function loadAppointment() {
      try {
        const response = await getAppointmentById(appointmentId, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const appointment = response?.appointment || response;

        if (
          !appointment ||
          String(appointment.id) !== appointmentId ||
          typeof appointment.status !== "string"
        ) {
          throw new Error("Unexpected appointment response.");
        }

        setResult({
          key: requestKey,
          appointment,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        const info = getErrorInfo(error);

        setResult({
          key: requestKey,
          error: {
            status: info.status,
            message: info.message || "Unable to retrieve appointment details.",
          },
        });
      }
    }

    void loadAppointment();

    return () => controller.abort();
  }, [appointmentId, validId, requestKey]);

  const unavailable =
    current?.error?.status === 404 || current?.error?.status === 403;

  return (
    <section
      aria-label="Booking confirmation"
      className="bl-container min-h-[75vh] pb-16 pt-8 sm:pt-10"
    >
      <div className="mx-auto max-w-[680px]">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="
            mb-7 flex flex-wrap items-center justify-center
            gap-2 text-xs text-muted
          "
        >
          <Link to="/" className={`${FOCUS} hover:text-brand`}>
            Home
          </Link>

          <BrandIcon name="chevron" size={14} />

          <Link to="/services" className={`${FOCUS} hover:text-brand`}>
            Treatments
          </Link>

          <BrandIcon name="chevron" size={14} />

          <span aria-current="page" className="font-semibold text-ink">
            Booking confirmation
          </span>
        </nav>

        {!validId ? (
          <ConfirmationError
            title="Invalid appointment reference"
            description="A valid appointment reference is required to view booking confirmation."
          />
        ) : !current ? (
          <ConfirmationSkeleton />
        ) : current.error ? (
          <ConfirmationError
            title={
              unavailable
                ? "Appointment unavailable"
                : "Unable to verify appointment"
            }
            description={
              unavailable
                ? "This appointment does not exist or is not accessible from your account."
                : current.error.message
            }
            onRetry={unavailable ? undefined : refresh}
          />
        ) : (
          <ConfirmationCard
            appointment={current.appointment}
            onRefresh={refresh}
          />
        )}
      </div>
    </section>
  );
}
