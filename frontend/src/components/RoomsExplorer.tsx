"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AvailabilityBar from "@/components/AvailabilityBar";
import RoomCard from "@/components/RoomCard";
import { ROOMS, type RoomItem } from "@/data/rooms";
import { SITE_CONFIG } from "@/data/site";
import {
  buildRoomsSearchHref,
  formatReadableDate,
  lookupAvailability,
  parseAvailabilityFromParams,
  type AvailabilityLookupState,
  type AvailabilityQuery,
  type AvailabilityResult,
} from "@/lib/availability";

interface RoomsExplorerProps {
  initialRooms?: RoomItem[];
  phonePrimary?: string;
}

export default function RoomsExplorer({
  initialRooms = ROOMS,
  phonePrimary = SITE_CONFIG.phonePrimary,
}: RoomsExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const parsed = parseAvailabilityFromParams(searchParams);
  const previewState = searchParams.get("state");

  const [lookupState, setLookupState] = useState<AvailabilityLookupState>(
    parsed.hasDates ? "loading" : "idle"
  );
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const runLookup = useCallback(
    async (query: AvailabilityQuery, signal?: AbortSignal) => {
      setLookupState("loading");
      try {
        const res = await lookupAvailability(query, {
          signal,
          previewState,
        });
        setResult(res);
        setLookupState(res.state);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setLookupState("error");
      }
    },
    [previewState]
  );

  useEffect(() => {
    if (!parsed.hasDates || !parsed.checkIn || !parsed.checkOut) {
      setLookupState("idle");
      setResult(null);
      return;
    }

    const controller = new AbortController();
    runLookup(
      {
        checkIn: parsed.checkIn,
        checkOut: parsed.checkOut,
        adults: parsed.adults ?? 2,
        children: parsed.children ?? 0,
      },
      controller.signal
    );

    return () => controller.abort();
  }, [
    parsed.hasDates,
    parsed.checkIn,
    parsed.checkOut,
    parsed.adults,
    parsed.children,
    runLookup,
  ]);

  const activeQuery: Partial<AvailabilityQuery> | undefined = parsed.hasDates
    ? {
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      adults: parsed.adults ?? 2,
      children: parsed.children ?? 0,
    }
    : undefined;

  const handleDateSearch = (query: AvailabilityQuery) => {
    router.push(buildRoomsSearchHref(query), { scroll: false });
  };

  const roomsToRender =
    result && result.rooms.length > 0
      ? result.rooms
      : initialRooms.map((room) => ({
        room,
        status: undefined,
        note: undefined,
      }));

  return (
    <>
      <AvailabilityBar
        id="check-availability"
        initialCheckIn={parsed.checkIn}
        initialCheckOut={parsed.checkOut}
        initialAdults={parsed.adults}
        initialChildren={parsed.children}
        onSearch={handleDateSearch}
      />

      <section className="section section--dark" aria-label="Available Rooms">
        <div className="site-container">
          <div className="section-header" data-aos="fade-down">
            <h2 className="section-title">
              Our Accommodation
            </h2>
            <div className="section-rule" />
            <p className="section-subtitle">
              Air-conditioned rooms on Ram Path with attached bathrooms, Wi-Fi,
              and transparent indicative tariffs.
            </p>
          </div>

          {lookupState === "loading" ? (
            <div
              className="availability-status availability-status--loading"
              role="status"
              aria-live="polite"
            >
              <div className="availability-status__spinner" aria-hidden="true" />
              <div>
                <h3>Checking availability for your dates...</h3>
                <p>
                  {parsed.checkIn && parsed.checkOut
                    ? `${formatReadableDate(parsed.checkIn)} to ${formatReadableDate(parsed.checkOut)} for ${parsed.adults ?? 2} Adults`
                    : "Please wait while we check room options."}
                </p>
              </div>
            </div>
          ) : null}

          {lookupState === "fallback" && result ? (
            <div
              className="availability-status availability-status--info"
              role="status"
            >
              <i className="fas fa-calendar-check" aria-hidden="true" />
              <div>
                <h3>Selected Stay Dates Preserved</h3>
                <p>{result.message}</p>
              </div>
            </div>
          ) : null}

          {lookupState === "available" && result ? (
            <div
              className="availability-status availability-status--success"
              role="status"
            >
              <i className="fas fa-check-circle" aria-hidden="true" />
              <div>
                <h3>Available Room Options</h3>
                <p>{result.message}</p>
              </div>
            </div>
          ) : null}

          {lookupState === "no_availability" ? (
            <div
              className="availability-status availability-status--empty"
              role="status"
            >
              <i className="fas fa-calendar-times" aria-hidden="true" />
              <div>
                <h3>No Rooms Available for Selected Dates</h3>
                <p>
                  {result?.message ||
                    "No rooms were returned for those dates. Please adjust your check-in/check-out dates above or contact our front desk for assistance."}
                </p>
                <div className="availability-status__actions">
                  <Link href="/rooms" className="btn btn-outline-light">
                    Reset Dates
                  </Link>
                  <Link
                    href="/contactus#booking-enquiry"
                    className="btn btn-primary"
                  >
                    Send Booking Enquiry
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          {lookupState === "error" ? (
            <div
              className="availability-status availability-status--error"
              role="alert"
            >
              <i className="fas fa-exclamation-circle" aria-hidden="true" />
              <div>
                <h3>Unable to Complete Availability Check</h3>
                <p>
                  {result?.message ||
                    "Please try checking again or send a direct booking enquiry with your dates."}
                </p>
                <div className="availability-status__actions">
                  {parsed.checkIn && parsed.checkOut ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        runLookup({
                          checkIn: parsed.checkIn!,
                          checkOut: parsed.checkOut!,
                          adults: parsed.adults ?? 2,
                          children: parsed.children ?? 0,
                        })
                      }
                    >
                      Try Again
                    </button>
                  ) : null}
                  <a href={`tel:${phonePrimary}`} className="btn btn-outline-light">
                    Call Front Desk
                  </a>
                </div>
              </div>
            </div>
          ) : null}

          {lookupState !== "no_availability" && lookupState !== "loading" ? (
            roomsToRender.length === 0 ? (
              <div className="availability-status availability-status--empty">
                <i className="fas fa-bed" aria-hidden="true" />
                <div>
                  <h3>Rooms Currently Updating</h3>
                  <p>
                    Please contact our front desk directly for room enquiries.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rooms-list">
                {roomsToRender.map(({ room, status, note }) => (
                  <RoomCard
                    key={room.slug}
                    room={room}
                    availabilityQuery={activeQuery}
                    availabilityStatus={status}
                    availabilityNote={note}
                  />
                ))}
              </div>
            )
          ) : null}
        </div>
      </section>
    </>
  );
}
