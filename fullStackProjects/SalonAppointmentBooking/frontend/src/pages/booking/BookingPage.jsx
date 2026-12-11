import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import { getServices } from "../../api/service.api";
import { getAvailability } from "../../api/availability.api";
import {
  createAppointment,
  getAppointmentById,
  verifyAppointmentPayment,
} from "../../api/appointment.api";

import { getErrorInfo } from "../../api/client.api";
import { openRazorpayCheckout } from "../../utils/razorpay";

import {
  getBookingDateRange,
  isBookingDateAllowed,
  formatBookingDate,
  formatSlotTime,
  formatSlotRange,
  formatPrice,
  formatDuration,
  getReservationExpiry,
  isReservationExpired,
  formatCountdown,
} from "../../utils/booking";

import BrandIcon from "../../components/brand/BrandIcon";

const FOCUS = `
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-brand focus-visible:ring-offset-2
`;

const FIELD = `
  ${FOCUS}
  min-h-12 w-full rounded-xl border border-line
  bg-surface px-4 py-3 text-sm text-ink
  transition-colors hover:border-brand-accent
  disabled:cursor-not-allowed disabled:opacity-60
`;

const PRIMARY = `
  ${FOCUS}
  flex min-h-12 w-full items-center justify-center gap-2
  rounded-xl bg-brand px-5 py-3 text-sm font-semibold
  text-white transition-colors hover:bg-brand-hover
  disabled:cursor-not-allowed disabled:opacity-50
  motion-reduce:transition-none
`;

function errorMessage(error, fallback) {
  return error?.response
    ? getErrorInfo(error).message || fallback
    : error?.message || fallback;
}

// Load the complete service catalog for treatment selection.
async function loadCatalog(signal) {
  const pageSize = 10;

  const firstPage = await getServices(
    { page: 1, limit: pageSize, sort: "name" },
    { signal },
  );

  const totalPages = Number(firstPage?.pagination?.totalPages);

  if (
    !Array.isArray(firstPage?.services) ||
    !Number.isSafeInteger(totalPages) ||
    totalPages < 0
  ) {
    throw new Error("Unexpected treatment catalog response.");
  }

  const records = [...firstPage.services];

  for (let page = 2; page <= totalPages; page += 1) {
    const data = await getServices(
      { page, limit: pageSize, sort: "name" },
      { signal },
    );

    if (!Array.isArray(data?.services)) {
      throw new Error("Unable to load the complete treatment catalog.");
    }

    records.push(...data.services);
  }

  return [
    ...new Map(
      records
        .filter((service) => service.isActive !== false)
        .map((service) => [service.id, service]),
    ).values(),
  ];
}

function BookingSection({ number, title, description, children }) {
  return (
    <section
      className="
      flex min-w-0 flex-col gap-5 rounded-[18px]
      border border-line bg-surface p-5 shadow-soft sm:p-6
    "
    >
      <header className="flex items-start gap-3">
        <span
          className="
          flex h-9 w-9 shrink-0 items-center justify-center
          rounded-xl bg-brand-soft text-sm font-bold text-brand
        "
        >
          {number}
        </span>

        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 className="font-display !text-lg !font-extrabold text-ink">
            {title}
          </h2>

          <p className="text-xs leading-5 text-muted">{description}</p>
        </div>
      </header>

      {children}
    </section>
  );
}

function Notice({ children, error = false, onRetry }) {
  return (
    <div
      role={error ? "alert" : undefined}
      className={[
        "flex items-start gap-3 rounded-xl p-4 text-sm leading-6",
        error ? "bg-danger-soft text-danger" : "bg-brand-soft text-muted",
      ].join(" ")}
    >
      <span className="mt-0.5 shrink-0">
        <BrandIcon name="info" size={18} />
      </span>

      <div className="min-w-0 flex-1">
        {children}

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 block font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-sm text-muted">{label}</dt>

      <dd className="break-words text-right text-sm font-semibold text-ink">
        {value || "Not selected"}
      </dd>
    </div>
  );
}

function LoadingSlots() {
  return (
    <div
      role="status"
      aria-label="Loading availability"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="
            h-12 animate-pulse rounded-xl
            bg-brand-soft motion-reduce:animate-none
          "
        />
      ))}
    </div>
  );
}

export default function BookingPage() {
  const { user, loading: authLoading } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const [catalog, setCatalog] = useState(null);
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0);

  const [notes, setNotes] = useState("");

  const [reservation, setReservation] = useState(null);
  const [paymentResponse, setPaymentResponse] = useState(null);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [expired, setExpired] = useState(false);
  const [now, setNow] = useState(Date.now);

  const paymentLock = useRef(false);
  const mounted = useRef(true);

  const { minDate, maxDate } = getBookingDateRange();

  // URL parameters preserve booking selections during login.
  const requestedServiceId = searchParams.get("serviceId") || "";
  const requestedStaffId = searchParams.get("staffId") || "";
  const requestedDate = searchParams.get("date");
  const requestedSlot = searchParams.get("startDateTime") || "";

  const date = isBookingDateAllowed(requestedDate) ? requestedDate : minDate;

  const currentCatalog = catalog?.attempt === catalogAttempt ? catalog : null;

  const services = currentCatalog?.services || [];

  const service =
    services.find((item) => String(item.id) === requestedServiceId) || null;

  const serviceId = service ? String(service.id) : "";

  const availabilityKey = JSON.stringify([
    serviceId,
    date,
    availabilityAttempt,
  ]);

  const currentAvailability =
    availabilityResult?.key === availabilityKey ? availabilityResult : null;

  const availability = currentAvailability?.data;

  const availabilityLoading = Boolean(serviceId) && !currentAvailability;

  const professionals = availability?.staff || [];

  const professional =
    professionals.find(
      (member) => String(member.staffId) === requestedStaffId,
    ) || null;

  const slots = (professional?.slots || []).filter(
    (slot) =>
      slot?.startDateTime && Date.parse(slot.startDateTime) > Date.now(),
  );

  const selectedSlot =
    slots.find((slot) => slot.startDateTime === requestedSlot) || null;

  const selectionLocked = paymentBusy || Boolean(reservation);

  const canBook = Boolean(
    service &&
    professional &&
    selectedSlot &&
    !availabilityLoading &&
    !currentAvailability?.error,
  );

  const reservationExpiry = getReservationExpiry(reservation);

  const reservationTimeEnded = isReservationExpired(reservation, now);

  const isCustomer = user?.role === "CUSTOMER";

  // Keep selection state in the URL rather than local storage.
  function updateSelection(changes) {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value == null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    setSearchParams(next, { replace: true });
  }

  function selectService(serviceId) {
    updateSelection({
      serviceId,
      date,
      staffId: "",
      startDateTime: "",
    });
  }

  function selectDate(nextDate) {
    updateSelection({
      date: nextDate,
      startDateTime: "",
    });
  }

  function selectProfessional(staffId) {
    updateSelection({
      staffId,
      startDateTime: "",
    });
  }

  function selectSlot(slot) {
    updateSelection({
      date,
      startDateTime: slot.startDateTime,
    });
  }

  function refreshAvailability() {
    updateSelection({ startDateTime: "" });
    setAvailabilityAttempt((attempt) => attempt + 1);
  }

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // Load treatments.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchCatalog() {
      try {
        const data = await loadCatalog(controller.signal);

        if (controller.signal.aborted) return;

        setCatalog({
          attempt: catalogAttempt,
          services: data,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setCatalog({
          attempt: catalogAttempt,
          error: errorMessage(error, "Unable to load treatments."),
        });
      }
    }

    void fetchCatalog();

    return () => controller.abort();
  }, [catalogAttempt]);

  // Fetch real availability across eligible professionals.
  useEffect(() => {
    if (!serviceId) return;

    const controller = new AbortController();

    async function fetchAvailability() {
      try {
        const data = await getAvailability(
          { serviceId, date },
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        if (!Array.isArray(data?.staff)) {
          throw new Error("Unexpected availability response.");
        }

        setAvailabilityResult({
          key: availabilityKey,
          data,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setAvailabilityResult({
          key: availabilityKey,
          error: errorMessage(
            error,
            "Unable to load appointment availability.",
          ),
        });
      }
    }

    void fetchAvailability();

    return () => controller.abort();
  }, [serviceId, date, availabilityKey]);

  // Reservation countdown.
  useEffect(() => {
    if (!reservation || expired) return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [reservation, expired]);

  function showConfirmation(appointment) {
    if (!mounted.current) return;

    navigate(
      `/booking/confirmation?appointmentId=${encodeURIComponent(
        appointment.id,
      )}`,
      { replace: true },
    );
  }

  // Only a confirmed, paid appointment represents successful booking.
  function handleTerminalStatus(appointment) {
    if (
      appointment?.status === "CONFIRMED" &&
      appointment?.payment?.status === "PAID"
    ) {
      showConfirmation(appointment);
      return true;
    }

    if (
      appointment?.status === "EXPIRED" ||
      appointment?.payment?.status === "EXPIRED"
    ) {
      setExpired(true);
      setPaymentError("");
      setPaymentMessage(
        "Your reservation has expired. Please select another available time.",
      );

      return true;
    }

    return false;
  }

  function startAgain() {
    if (paymentLock.current || !expired) return;

    setReservation(null);
    setPaymentResponse(null);
    setExpired(false);
    setPaymentError("");
    setPaymentMessage("");

    refreshAvailability();
  }

  // Reserve the selected slot and complete payment.
  async function handlePayment() {
    if (paymentLock.current || authLoading || expired) return;

    if (!reservation && !canBook) return;

    if (!user) {
      navigate("/login", {
        state: { from: location },
      });

      return;
    }

    if (!isCustomer) {
      setPaymentError(
        "Please sign in with a customer account to book an appointment.",
      );

      return;
    }

    paymentLock.current = true;

    setPaymentBusy(true);
    setPaymentError("");
    setPaymentMessage("");

    let appointment = reservation;
    let credentials = paymentResponse;

    try {
      if (!appointment) {
        if (
          !selectedSlot ||
          Date.parse(selectedSlot.startDateTime) <= Date.now()
        ) {
          refreshAvailability();

          throw new Error(
            "This time slot is no longer available. Please select another time.",
          );
        }

        appointment = await createAppointment({
          serviceId: service.id,
          staffId: professional.staffId,
          startDateTime: selectedSlot.startDateTime,
          notes,
        });

        if (appointment?.id == null) {
          throw new Error(
            "Unable to confirm reservation creation. Check your appointments before trying again.",
          );
        }

        setReservation(appointment);
        setNow(Date.now());
      } else {
        // Check the existing reservation before attempting payment again.
        const latest = await getAppointmentById(appointment.id);

        if (handleTerminalStatus(latest)) return;

        if (latest?.status !== "PENDING_PAYMENT") {
          throw new Error("This appointment is no longer awaiting payment.");
        }

        if (!credentials) {
          if (
            isReservationExpired(latest) ||
            isReservationExpired(appointment)
          ) {
            throw new Error(
              "The reservation period has ended. Check its status again before creating another booking.",
            );
          }

          if (latest.payment?.status !== "PENDING") {
            throw new Error("Unable to confirm the pending payment status.");
          }
        }
      }

      if (!credentials) {
        if (isReservationExpired(appointment)) {
          throw new Error("This reservation has expired.");
        }

        const checkout = await openRazorpayCheckout(appointment, user);

        if (checkout.status !== "submitted") {
          setPaymentMessage(
            checkout.message ||
              "Payment was not completed. You can retry the existing reservation.",
          );

          return;
        }

        credentials = checkout.paymentResponse;

        // Retain credentials in memory if backend verification fails.
        setPaymentResponse(credentials);
      }

      const verified = await verifyAppointmentPayment(
        appointment.id,
        credentials,
      );

      if (handleTerminalStatus(verified)) return;

      const latest = await getAppointmentById(appointment.id);

      if (!handleTerminalStatus(latest)) {
        throw new Error(
          "Payment confirmation is not yet available. Check the payment status again.",
        );
      }
    } catch (error) {
      console.error("Booking operation failed:", error);

      setPaymentError(
        credentials
          ? "Payment verification could not be confirmed. Use Check payment status instead of making another payment."
          : errorMessage(
              error,
              "Unable to complete your booking. Please try again.",
            ),
      );
    } finally {
      paymentLock.current = false;
      setPaymentBusy(false);
    }
  }

  const paymentButtonLabel = paymentBusy
    ? "Processing…"
    : paymentResponse || reservationTimeEnded
      ? "Check payment status"
      : reservation
        ? "Retry test payment"
        : !user
          ? "Sign in to continue"
          : "Continue to test payment";

  const closed = availability?.closureReason;

  const closedMessage =
    closed === "HOLIDAY"
      ? "The salon is closed for a holiday on this date."
      : closed === "SALON_CLOSED"
        ? "The salon is closed on this date."
        : "Appointment availability is currently restricted.";

  return (
    <section className="bl-container min-h-[75vh] pb-16 pt-8 sm:pt-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex flex-wrap items-center gap-2 text-xs text-muted"
      >
        <Link to="/" className="hover:text-brand">
          Home
        </Link>

        <BrandIcon name="chevron" size={14} />

        <Link to="/services" className="hover:text-brand">
          Treatments
        </Link>

        <BrandIcon name="chevron" size={14} />

        <span aria-current="page" className="font-semibold text-ink">
          Book appointment
        </span>
      </nav>

      {/* Page heading */}
      <header className="mb-8 flex flex-col gap-3">
        <h1
          className="
          font-display !text-3xl !font-extrabold
          !tracking-headline text-ink sm:!text-4xl
        "
        >
          Book your appointment
        </h1>

        <p className="max-w-xl text-sm leading-7 text-muted">
          Choose your treatment, preferred professional and a time that works
          for you.
        </p>
      </header>

      <div
        className="
        grid items-start gap-6
        lg:grid-cols-[minmax(0,1fr)_350px]
        xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8
      "
      >
        {/* Booking selections */}
        <fieldset
          disabled={selectionLocked}
          className="flex min-w-0 flex-col gap-5"
        >
          <legend className="sr-only">Appointment preferences</legend>

          {/* Step 1: Treatment */}
          <BookingSection
            number="01"
            title="Choose your treatment"
            description="Select the salon service you would like to book."
          >
            {!currentCatalog ? (
              <div
                role="status"
                className="h-12 animate-pulse rounded-xl bg-brand-soft"
              >
                <span className="sr-only">Loading treatments</span>
              </div>
            ) : currentCatalog.error ? (
              <Notice
                error
                onRetry={() => setCatalogAttempt((attempt) => attempt + 1)}
              >
                {currentCatalog.error}
              </Notice>
            ) : services.length === 0 ? (
              <Notice>No treatments are currently available.</Notice>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-service"
                    className="text-xs font-semibold text-ink"
                  >
                    Treatment
                  </label>

                  <select
                    id="booking-service"
                    value={serviceId}
                    onChange={(event) => selectService(event.target.value)}
                    className={FIELD}
                  >
                    <option value="">Select a treatment</option>

                    {services.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {formatPrice(item.price)}
                      </option>
                    ))}
                  </select>
                </div>

                {service && (
                  <div
                    className="
                    flex flex-wrap items-center justify-between gap-4
                    rounded-xl border border-line bg-canvas p-4
                  "
                  >
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <span className="text-sm font-semibold text-ink">
                        {service.name}
                      </span>

                      <span className="text-xs text-muted">
                        {service.category} ·{" "}
                        {formatDuration(service.durationMinutes)}
                      </span>
                    </div>

                    <span className="font-display text-lg font-extrabold text-brand">
                      {formatPrice(service.price)}
                    </span>
                  </div>
                )}
              </>
            )}
          </BookingSection>

          {/* Step 2: Date */}
          <BookingSection
            number="02"
            title="Choose a date"
            description="Appointments can be booked up to 60 days in advance."
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="booking-date"
                className="text-xs font-semibold text-ink"
              >
                Appointment date
              </label>

              <input
                id="booking-date"
                type="date"
                min={minDate}
                max={maxDate}
                value={date}
                disabled={!service}
                onChange={(event) => {
                  const value = event.target.value;

                  if (isBookingDateAllowed(value)) {
                    selectDate(value);
                  }
                }}
                className={FIELD}
              />

              <p className="text-xs text-muted">
                All appointment times are shown in IST (Asia/Kolkata).
              </p>
            </div>
          </BookingSection>

          {/* Step 3: Professional */}
          <BookingSection
            number="03"
            title="Select a professional"
            description="Choose from professionals offering your selected treatment."
          >
            {!service ? (
              <Notice>Select a treatment to find professionals.</Notice>
            ) : availabilityLoading ? (
              <LoadingSlots />
            ) : currentAvailability?.error ? (
              <Notice error onRetry={refreshAvailability}>
                {currentAvailability.error}
              </Notice>
            ) : closed ? (
              <Notice>{closedMessage} Please choose another date.</Notice>
            ) : professionals.length === 0 ? (
              <Notice>
                No eligible professionals were found for this date. Please try
                another date.
              </Notice>
            ) : (
              <div
                role="group"
                aria-label="Available professionals"
                className="grid gap-3 sm:grid-cols-2"
              >
                {professionals.map((member) => {
                  const active = String(member.staffId) === requestedStaffId;

                  const slotCount = (member.slots || []).filter(
                    (slot) => Date.parse(slot.startDateTime) > Date.now(),
                  ).length;

                  return (
                    <button
                      key={member.staffId}
                      type="button"
                      aria-pressed={active}
                      disabled={slotCount === 0}
                      onClick={() => selectProfessional(member.staffId)}
                      className={[
                        FOCUS,
                        "flex min-w-0 items-center gap-3 rounded-xl",
                        "border p-4 text-left transition-colors",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        active
                          ? "border-brand bg-brand-soft"
                          : "border-line bg-surface hover:border-brand-accent hover:bg-canvas",
                      ].join(" ")}
                    >
                      <span
                        className="
                        flex h-11 w-11 shrink-0 items-center
                        justify-center rounded-xl bg-brand-soft
                        text-sm font-bold text-brand
                      "
                      >
                        {member.name?.trim()?.charAt(0).toUpperCase() || (
                          <BrandIcon name="user" size={20} />
                        )}
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="break-words text-sm font-semibold text-ink">
                          {member.name || "Salon professional"}
                        </span>

                        <span className="text-xs text-muted">
                          {slotCount === 0
                            ? "No available times"
                            : `${slotCount} available ${
                                slotCount === 1 ? "time" : "times"
                              }`}
                        </span>
                      </span>

                      {active && (
                        <span className="shrink-0 text-brand">
                          <BrandIcon name="check" size={18} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </BookingSection>

          {/* Step 4: Available times */}
          <BookingSection
            number="04"
            title="Choose an appointment time"
            description="Select one of the available time slots below."
          >
            {availabilityLoading ? (
              <LoadingSlots />
            ) : !professional ? (
              <Notice>
                Select a professional to view their available times.
              </Notice>
            ) : slots.length === 0 ? (
              <Notice>
                There are no available time slots for this professional on the
                selected date.
              </Notice>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-muted">
                    {formatBookingDate(date)}
                  </p>

                  <button
                    type="button"
                    onClick={refreshAvailability}
                    className="
                      text-xs font-semibold text-brand
                      hover:underline disabled:opacity-50
                    "
                  >
                    Refresh times
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Available appointment times"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
                >
                  {slots.map((slot) => {
                    const active =
                      selectedSlot?.startDateTime === slot.startDateTime;

                    return (
                      <button
                        key={slot.startDateTime}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectSlot(slot)}
                        className={[
                          FOCUS,
                          "min-h-12 rounded-xl border px-3 py-3",
                          "text-sm font-semibold transition-colors",
                          "disabled:cursor-not-allowed",
                          active
                            ? "border-brand bg-brand text-white"
                            : "border-line bg-surface text-ink hover:border-brand-accent hover:bg-brand-soft hover:text-brand",
                        ].join(" ")}
                      >
                        {formatSlotTime(slot.startDateTime)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </BookingSection>

          {/* Optional customer notes */}
          {isCustomer && (
            <BookingSection
              number="05"
              title="Appointment notes"
              description="Anything you would like your professional to know? Optional."
            >
              <label htmlFor="booking-notes" className="sr-only">
                Appointment notes
              </label>

              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add any relevant appointment notes..."
                className={`${FIELD} resize-y`}
              />
            </BookingSection>
          )}
        </fieldset>

        {/* Booking summary */}
        <aside className="lg:sticky lg:top-28">
          <div
            className="
            overflow-hidden rounded-[18px]
            border border-line bg-surface shadow-card
          "
          >
            <header className="border-b border-line bg-brand-soft/60 p-6">
              <h2
                className="
                font-display !text-xl !font-extrabold
                !tracking-tight text-ink
              "
              >
                Booking summary
              </h2>

              <p className="mt-2 text-xs leading-5 text-muted">
                Review your appointment before continuing.
              </p>
            </header>

            <div className="flex flex-col gap-5 p-5 sm:p-6">
              {service ? (
                <div
                  className="
                  flex items-center gap-3 rounded-xl
                  border border-line bg-canvas p-4
                "
                >
                  <span
                    className="
                    flex h-12 w-12 shrink-0 items-center justify-center
                    rounded-xl bg-brand-soft text-brand
                  "
                  >
                    <BrandIcon name="scissors" size={23} />
                  </span>

                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="break-words text-sm font-bold text-ink">
                      {service.name}
                    </p>

                    <p className="text-xs text-muted">{service.category}</p>
                  </div>
                </div>
              ) : (
                <Notice>Your selected treatment will appear here.</Notice>
              )}

              <dl className="flex flex-col gap-4">
                <SummaryRow label="Professional" value={professional?.name} />

                <SummaryRow label="Date" value={formatBookingDate(date)} />

                <SummaryRow
                  label="Time"
                  value={
                    selectedSlot
                      ? formatSlotRange(
                          selectedSlot.startDateTime,
                          selectedSlot.endDateTime,
                        )
                      : undefined
                  }
                />

                <SummaryRow
                  label="Duration"
                  value={
                    service
                      ? formatDuration(service.durationMinutes)
                      : undefined
                  }
                />
              </dl>

              <div className="border-t border-line pt-5">
                <div className="flex items-end justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-ink">
                      Total amount
                    </span>

                    <span className="text-xs text-muted">
                      INR · Test payment
                    </span>
                  </div>

                  <span
                    className="
                    font-display text-3xl font-extrabold
                    tracking-tight text-brand
                  "
                  >
                    {formatPrice(reservation?.price ?? service?.price)}
                  </span>
                </div>
              </div>

              {/* Reservation countdown */}
              {reservation && !expired && (
                <div
                  className="
                  flex flex-col gap-2 rounded-xl
                  border border-line bg-canvas p-4
                "
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      Pending reservation
                    </span>

                    {reservationExpiry !== null && (
                      <span
                        className="
                        font-mono text-sm font-bold
                        tabular-nums text-brand
                      "
                      >
                        {formatCountdown(reservationExpiry, now)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-5 text-muted">
                    {reservationTimeEnded
                      ? "Reservation time has ended. Check its status before continuing."
                      : "Your appointment is reserved temporarily while payment is completed."}
                  </p>
                </div>
              )}

              {paymentError && <Notice error>{paymentError}</Notice>}

              {paymentMessage && <Notice>{paymentMessage}</Notice>}

              {user && !isCustomer && (
                <Notice>
                  Appointments can only be booked using a customer account.
                </Notice>
              )}

              {expired ? (
                <button type="button" onClick={startAgain} className={PRIMARY}>
                  Choose another time
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={
                    authLoading ||
                    paymentBusy ||
                    (!reservation && !canBook) ||
                    Boolean(user && !isCustomer)
                  }
                  className={PRIMARY}
                >
                  {paymentBusy && (
                    <span
                      className="
                      h-4 w-4 animate-spin rounded-full
                      border-2 border-white/40 border-t-white
                    "
                    />
                  )}

                  {paymentButtonLabel}

                  {!paymentBusy && <BrandIcon name="arrow" size={18} />}
                </button>
              )}

              {/* Test Mode disclosure */}
              <div className="flex items-start gap-2 text-xs leading-5 text-muted">
                <span className="mt-0.5 shrink-0 text-brand">
                  <BrandIcon name="lock" size={15} />
                </span>

                <p>
                  Secure Razorpay Test Mode checkout. This demonstration does
                  not involve real payment charges.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 px-2 text-center text-xs leading-5 text-muted">
            Your appointment is confirmed only after successful server-side
            payment verification.
          </p>
        </aside>
      </div>
    </section>
  );
}
