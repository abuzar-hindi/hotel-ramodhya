"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ROOMS, type RoomItem } from "@/data/rooms";
import { SITE_CONFIG } from "@/data/site";
import {
  addDays,
  calculateNights,
  formatReadableDate,
  getDefaultAvailabilityDates,
  parseAvailabilityFromParams,
  submitBookingEnquiry,
  validateAvailabilityDates,
} from "@/lib/availability";

interface BookingEnquiryFormProps {
  defaultRoomSlug?: string;
  rooms?: RoomItem[];
  heading?: string;
  description?: string;
  bookingEngineUrl?: string;
  contactInfo?: {
    name: string;
    phonePrimary: string;
    email: string;
    whatsappUrl: string;
  };
}

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function BookingEnquiryForm({
  defaultRoomSlug,
  rooms = ROOMS,
  heading = "Send Booking Enquiry",
  description = "Share your stay dates and contact details. Our front desk team will confirm room availability and assist with your reservation.",
  bookingEngineUrl,
  contactInfo,
}: BookingEnquiryFormProps) {
  const formId = useId();
  const searchParams = useSearchParams();
  const parsed = parseAvailabilityFromParams(searchParams);

  const hotelName = contactInfo?.name || SITE_CONFIG.name;
  const phonePrimary = contactInfo?.phonePrimary || SITE_CONFIG.phonePrimary;
  const contactEmail = contactInfo?.email || SITE_CONFIG.email;
  const whatsappUrl = contactInfo?.whatsappUrl || SITE_CONFIG.whatsappUrl;

  const availableRooms = rooms.length > 0 ? rooms : ROOMS;
  const initialRoomSlug = defaultRoomSlug || availableRooms[0]?.slug || "";

  const [today, setToday] = useState("");
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [roomSlug, setRoomSlug] = useState(initialRoomSlug);
  const [checkIn, setCheckIn] = useState(parsed.checkIn || "");
  const [checkOut, setCheckOut] = useState(parsed.checkOut || "");
  const [adults, setAdults] = useState(parsed.adults ?? 2);
  const [children, setChildren] = useState(parsed.children ?? 0);
  const [notes, setNotes] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitOutcome, setSubmitOutcome] = useState<{
    mode: "backend" | "fallback";
    ok: boolean;
    reference?: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const defaults = getDefaultAvailabilityDates();
    setToday(defaults.today);
    setCheckIn(parsed.checkIn || defaults.checkIn);
    setCheckOut(parsed.checkOut || defaults.checkOut);
    setAdults(parsed.adults ?? 2);
    setChildren(parsed.children ?? 0);
  }, [parsed.checkIn, parsed.checkOut, parsed.adults, parsed.children]);

  useEffect(() => {
    if (!availableRooms.some((r) => r.slug === roomSlug) && availableRooms[0]) {
      setRoomSlug(availableRooms[0].slug);
    }
  }, [availableRooms, roomSlug]);

  const markFormChanged = () => {
    if (submitOutcome?.ok) {
      idempotencyKeyRef.current = createIdempotencyKey();
      setSubmitOutcome(null);
    }
  };

  const selectedRoom =
    availableRooms.find((r) => r.slug === roomSlug) || availableRooms[0];
  const nights = calculateNights(checkIn, checkOut);
  const minCheckOut = checkIn
    ? addDays(checkIn, 1)
    : today
      ? addDays(today, 1)
      : "";

  const handleCheckInChange = (val: string) => {
    setCheckIn(val);
    setError(null);
    markFormChanged();
    if (val && (!checkOut || checkOut <= val)) {
      setCheckOut(addDays(val, 1));
    }
  };

  const buildDirectSummaryText = () => {
    const stayDates =
      checkIn && checkOut
        ? `${formatReadableDate(checkIn)} to ${formatReadableDate(checkOut)} (${nights} ${nights === 1 ? "night" : "nights"
        })`
        : "Flexible dates";
    return [
      `Booking Enquiry — ${hotelName}`,
      `Guest Name: ${guestName || "Guest"}`,
      `Phone: ${phone || "Not provided"}`,
      email ? `Email: ${email}` : null,
      `Room Type: ${selectedRoom?.name || "Premium Deluxe Room"}`,
      `Dates: ${stayDates}`,
      `Guests: ${adults} Adult(s), ${children} Child(ren)`,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const submitCurrentEnquiry = async () => {
    if (websiteHoneypot || submitting) return;

    if (guestName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setError("Please enter a valid contact or WhatsApp phone number.");
      return;
    }
    const dateError = validateAvailabilityDates(
      checkIn,
      checkOut,
      today || undefined
    );
    if (dateError) {
      setError(dateError);
      return;
    }

    setError(null);
    setSubmitting(true);
    const outcome = await submitBookingEnquiry({
      guestName: guestName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      roomSlug: selectedRoom?.slug || roomSlug,
      roomName: selectedRoom?.name || "Premium Deluxe Room",
      checkIn,
      checkOut,
      adults,
      children,
      notes: notes.trim(),
      website: websiteHoneypot,
      idempotencyKey: idempotencyKeyRef.current,
    });
    setSubmitting(false);
    setSubmitOutcome(outcome);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitCurrentEnquiry();
  };

  const summaryText = buildDirectSummaryText();
  const whatsappEnquiryHref = `${whatsappUrl}?text=${encodeURIComponent(
    summaryText
  )}`;
  const mailtoEnquiryHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Booking Enquiry: ${selectedRoom?.name || hotelName} (${checkIn || "Dates"} - ${checkOut || ""})`
  )}&body=${encodeURIComponent(summaryText)}`;

  return (
    <div id="booking-enquiry" className="enquiry-card">
      <div className="enquiry-card__header">
        <h3 className="enquiry-card__title">{heading}</h3>
        <p className="enquiry-card__desc">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="enquiry-form" noValidate>
        <div className="enquiry-honeypot" aria-hidden="true">
          <label htmlFor={`${formId}-website`}>Leave blank</label>
          <input
            id={`${formId}-website`}
            tabIndex={-1}
            autoComplete="off"
            value={websiteHoneypot}
            onChange={(e) => setWebsiteHoneypot(e.target.value)}
          />
        </div>

        <div className="enquiry-form__row">
          <div className="enquiry-form__field">
            <label htmlFor={`${formId}-name`}>Full Name *</label>
            <input
              id={`${formId}-name`}
              type="text"
              required
              minLength={2}
              placeholder="Your full name"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                markFormChanged();
              }}
            />
          </div>

          <div className="enquiry-form__field">
            <label htmlFor={`${formId}-phone`}>Phone / WhatsApp *</label>
            <input
              id={`${formId}-phone`}
              type="tel"
              required
              minLength={7}
              placeholder="+91 9XXXXXXXXX"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                markFormChanged();
              }}
            />
          </div>
        </div>

        <details
          className="enquiry-details enquiry-details--stay"
          open={!parsed.hasDates}
        >
          <summary>
            <span>
              <strong>Stay details</strong>
              <small>
                {formatReadableDate(checkIn)} – {formatReadableDate(checkOut)} ·{" "}
                {selectedRoom?.name || "Room"} · {adults} adult
                {adults === 1 ? "" : "s"}
                {children > 0 ? `, ${children} child${children === 1 ? "" : "ren"}` : ""}
              </small>
            </span>
            <i className="fas fa-chevron-down" aria-hidden="true" />
          </summary>
          <div className="enquiry-details__content">
            <div className="enquiry-form__row">
              <div className="enquiry-form__field">
                <label htmlFor={`${formId}-room`}>Room type</label>
                <select
                  id={`${formId}-room`}
                  value={roomSlug}
                  onChange={(e) => {
                    setRoomSlug(e.target.value);
                    markFormChanged();
                  }}
                >
                  {availableRooms.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="enquiry-form__field">
                <label htmlFor={`${formId}-adults`}>Adults</label>
                <select
                  id={`${formId}-adults`}
                  value={adults}
                  onChange={(e) => {
                    setAdults(Number(e.target.value));
                    markFormChanged();
                  }}
                >
                  <option value={1}>1 Adult</option>
                  <option value={2}>2 Adults</option>
                  <option value={3}>3 Adults</option>
                  <option value={4}>4 Adults</option>
                  <option value={5}>5+ Adults</option>
                </select>
              </div>
            </div>

            <div className="enquiry-form__row">
              <div className="enquiry-form__field">
                <label htmlFor={`${formId}-checkin`}>Check-in date *</label>
                <input
                  id={`${formId}-checkin`}
                  type="date"
                  required
                  min={today || undefined}
                  value={checkIn}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                />
              </div>
              <div className="enquiry-form__field">
                <label htmlFor={`${formId}-checkout`}>Check-out date *</label>
                <input
                  id={`${formId}-checkout`}
                  type="date"
                  required
                  min={minCheckOut || undefined}
                  value={checkOut}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    setError(null);
                    markFormChanged();
                  }}
                />
              </div>
            </div>

            <div className="enquiry-form__field enquiry-form__field--compact">
              <label htmlFor={`${formId}-children`}>Children</label>
              <select
                id={`${formId}-children`}
                value={children}
                onChange={(e) => {
                  setChildren(Number(e.target.value));
                  markFormChanged();
                }}
              >
                <option value={0}>0 Children</option>
                <option value={1}>1 Child</option>
                <option value={2}>2 Children</option>
                <option value={3}>3 Children</option>
              </select>
            </div>
          </div>
        </details>

        <details className="enquiry-details">
          <summary>
            <span>
              <strong>Optional details</strong>
              <small>Email or a note for our reception team</small>
            </span>
            <i className="fas fa-chevron-down" aria-hidden="true" />
          </summary>
          <div className="enquiry-details__content">
            <div className="enquiry-form__field">
              <label htmlFor={`${formId}-email`}>Email address (optional)</label>
              <input
                id={`${formId}-email`}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  markFormChanged();
                }}
              />
            </div>
            <div className="enquiry-form__field">
              <label htmlFor={`${formId}-notes`}>
                Special requests (optional)
              </label>
              <textarea
                id={`${formId}-notes`}
                rows={3}
                placeholder="Arrival time or anything else we should know"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  markFormChanged();
                }}
              />
            </div>
          </div>
        </details>

        {error ? (
          <p className="enquiry-form__error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn btn-primary enquiry-form__submit"
          disabled={submitting}
        >
          {submitting ? "Sending Enquiry..." : "Send Booking Enquiry"}
        </button>
      </form>

      {submitOutcome ? (
        <div
          className={`enquiry-result${submitOutcome.ok ? " enquiry-result--ready" : " enquiry-result--error"
            }`}
          role="status"
        >
          <h4>
            {submitOutcome.ok
              ? submitOutcome.reference
                ? `Enquiry Received (${submitOutcome.reference})`
                : "Enquiry Received"
              : "Submission Failed"}
          </h4>
          <p>{submitOutcome.message}</p>
          <div className="enquiry-result__actions">
            {!submitOutcome.ok ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={submitting}
                onClick={() => void submitCurrentEnquiry()}
              >
                Retry Submission
              </button>
            ) : null}
            <a
              href={whatsappEnquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <i className="fab fa-whatsapp" aria-hidden="true" /> Send via WhatsApp
            </a>
            <a href={mailtoEnquiryHref} className="btn btn-outline">
              <i className="far fa-envelope" aria-hidden="true" /> Send via Email
            </a>
          </div>
        </div>
      ) : null}

      <div className="enquiry-card__footer">
        <p>
          Need immediate assistance? Call{" "}
          <a href={`tel:${phonePrimary}`}>{phonePrimary}</a> or{" "}
          <a
            href={bookingEngineUrl || SITE_CONFIG.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            open our online booking desk
          </a>
          .
        </p>
      </div>
    </div>
  );
}
