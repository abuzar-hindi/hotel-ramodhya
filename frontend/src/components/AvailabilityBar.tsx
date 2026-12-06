"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  addDays,
  buildRoomsSearchHref,
  getDefaultAvailabilityDates,
  validateAvailabilityDates,
} from "@/lib/availability";

interface AvailabilityBarProps {
  id?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  floating?: boolean;
  heading?: string;
  subtitle?: string;
  onSearch?: (query: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
  }) => void;
}

export default function AvailabilityBar({
  id = "check-availability",
  initialCheckIn,
  initialCheckOut,
  initialAdults = 2,
  initialChildren = 0,
  heading = "Book Your Stay",
  subtitle = "Select your check-in and check-out dates to verify availability on Ram Path, Ayodhya.",
  onSearch,
}: AvailabilityBarProps) {
  const router = useRouter();
  const baseId = useId();
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState(initialCheckIn || "");
  const [checkOut, setCheckOut] = useState(initialCheckOut || "");
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const defaults = getDefaultAvailabilityDates();
    setToday(defaults.today);
    setCheckIn(initialCheckIn || defaults.checkIn);
    setCheckOut(initialCheckOut || defaults.checkOut);
    setAdults(initialAdults);
    setChildren(initialChildren);
  }, [initialCheckIn, initialCheckOut, initialAdults, initialChildren]);

  const minCheckOut = checkIn ? addDays(checkIn, 1) : today ? addDays(today, 1) : "";

  const handleCheckInChange = (nextCheckIn: string) => {
    setCheckIn(nextCheckIn);
    setError(null);
    if (nextCheckIn && (!checkOut || checkOut <= nextCheckIn)) {
      setCheckOut(addDays(nextCheckIn, 1));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateAvailabilityDates(
      checkIn,
      checkOut,
      today || undefined
    );
    if (validationError) {
      setError(validationError);
      return;
    }

    const query = { checkIn, checkOut, adults, children };
    if (onSearch) {
      onSearch(query);
    } else {
      router.push(buildRoomsSearchHref(query));
    }
  };

  return (
    <section
      id={id}
      aria-label="Check room availability"
      className="availability-band"
    >
      <div className="site-container">
        <div className="availability-band__head">
          <h2 className="availability-band__title">{heading}</h2>
          <div className="availability-band__rule" />
          <p className="availability-band__subtitle">{subtitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="availability-card"
          noValidate
        >
          <div className="availability-grid">
            <div className="availability-field">
              <label htmlFor={`${baseId}-checkin`} className="availability-label">
                Check-in
              </label>
              <input
                id={`${baseId}-checkin`}
                name="checkIn"
                type="date"
                className="availability-input"
                value={checkIn}
                min={today || undefined}
                onChange={(e) => handleCheckInChange(e.target.value)}
                required
              />
            </div>

            <div className="availability-field">
              <label htmlFor={`${baseId}-checkout`} className="availability-label">
                Check-out
              </label>
              <input
                id={`${baseId}-checkout`}
                name="checkOut"
                type="date"
                className="availability-input"
                value={checkOut}
                min={minCheckOut || undefined}
                onChange={(e) => {
                  setCheckOut(e.target.value);
                  setError(null);
                }}
                required
              />
            </div>

            <div className="availability-field">
              <label htmlFor={`${baseId}-adults`} className="availability-label">
                Adults
              </label>
              <select
                id={`${baseId}-adults`}
                name="adults"
                className="availability-input"
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
              >
                <option value={1}>1 Adult</option>
                <option value={2}>2 Adults</option>
                <option value={3}>3 Adults</option>
                <option value={4}>4 Adults</option>
                <option value={5}>5+ Adults</option>
              </select>
            </div>

            <div className="availability-field">
              <label htmlFor={`${baseId}-children`} className="availability-label">
                Children
              </label>
              <select
                id={`${baseId}-children`}
                name="children"
                className="availability-input"
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
              >
                <option value={0}>0 Children</option>
                <option value={1}>1 Child</option>
                <option value={2}>2 Children</option>
                <option value={3}>3 Children</option>
              </select>
            </div>

            <div className="availability-submit-wrap">
              <button type="submit" className="btn btn-primary availability-btn">
                Search
              </button>
            </div>
          </div>

          {error ? (
            <p className="availability-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
