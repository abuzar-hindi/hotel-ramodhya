"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AvailabilityBar from "@/components/AvailabilityBar";
import RoomCard from "@/components/RoomCard";
import type { RoomItem } from "@/data/rooms";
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
import { fetchPublicRoomsCatalog } from "@/lib/public-api";
import BrandedLoader from "@/components/BrandedLoader";

interface RoomsExplorerProps {
  initialRooms?: RoomItem[];
  initialCatalogOk?: boolean;
  initialCatalogError?: string;
  phonePrimary?: string;
}

export default function RoomsExplorer({
  initialRooms = [],
  initialCatalogOk = true,
  initialCatalogError,
  phonePrimary = SITE_CONFIG.phonePrimary,
}: RoomsExplorerProps) {
  const searchParams = useSearchParams();
  const parsed = parseAvailabilityFromParams(searchParams);
  const previewState = searchParams.get("state");

  const resultsHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const lookupSeqRef = useRef(0);
  const lastHandledQueryKeyRef = useRef<string>("");

  const [catalogRooms, setCatalogRooms] = useState<RoomItem[]>(initialRooms);
  const [catalogOk, setCatalogOk] = useState(initialCatalogOk);
  const [catalogError, setCatalogError] = useState<string | undefined>(
    initialCatalogError
  );
  const [retryingCatalog, setRetryingCatalog] = useState(false);

  const [lookupState, setLookupState] = useState<AvailabilityLookupState>(
    parsed.hasDates ? "loading" : "idle"
  );
  const [activeQuery, setActiveQuery] = useState<AvailabilityQuery | null>(
    parsed.hasDates && parsed.checkIn && parsed.checkOut
      ? {
          checkIn: parsed.checkIn,
          checkOut: parsed.checkOut,
          adults: parsed.adults ?? 2,
          children: parsed.children ?? 0,
        }
      : null
  );
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  const runLookup = useCallback(
    async (query: AvailabilityQuery) => {
      lookupAbortRef.current?.abort();
      const controller = new AbortController();
      lookupAbortRef.current = controller;
      const reqId = lookupSeqRef.current + 1;
      lookupSeqRef.current = reqId;

      setActiveQuery(query);
      setLookupState("loading");
      try {
        const res = await lookupAvailability(query, {
          signal: controller.signal,
          previewState,
        });
        if (lookupSeqRef.current !== reqId) return;
        setResult(res);
        setLookupState(res.state);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (lookupSeqRef.current !== reqId) return;
        setLookupState("error");
      }
    },
    [previewState]
  );

  useEffect(() => {
    if (!parsed.hasDates || !parsed.checkIn || !parsed.checkOut) {
      lastHandledQueryKeyRef.current = "";
      setActiveQuery(null);
      setLookupState("idle");
      setResult(null);
      return;
    }

    const queryKey = `${parsed.checkIn}|${parsed.checkOut}|${parsed.adults ?? 2}|${parsed.children ?? 0}|${previewState || ""}`;
    if (lastHandledQueryKeyRef.current === queryKey) {
      return;
    }
    lastHandledQueryKeyRef.current = queryKey;

    void runLookup({
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      adults: parsed.adults ?? 2,
      children: parsed.children ?? 0,
    });

    return () => {
      lookupAbortRef.current?.abort();
    };
  }, [
    parsed.hasDates,
    parsed.checkIn,
    parsed.checkOut,
    parsed.adults,
    parsed.children,
    previewState,
    runLookup,
  ]);

  const handleRetryCatalog = async () => {
    if (retryingCatalog) return;
    setRetryingCatalog(true);
    const res = await fetchPublicRoomsCatalog();
    setRetryingCatalog(false);
    if (res.ok) {
      setCatalogRooms(res.rooms);
      setCatalogOk(true);
      setCatalogError(undefined);
    } else {
      setCatalogOk(catalogRooms.length > 0);
      setCatalogError(res.error);
    }
  };

  const handleDialogResultsReady = useCallback(
    (query: AvailabilityQuery, nextResult: AvailabilityResult) => {
      const queryKey = `${query.checkIn}|${query.checkOut}|${query.adults}|${query.children}|${previewState || ""}`;
      lastHandledQueryKeyRef.current = queryKey;
      setActiveQuery(query);
      setResult(nextResult);
      setLookupState(nextResult.state);

      if (typeof window !== "undefined") {
        const nextHref = buildRoomsSearchHref(query);
        window.history.replaceState(null, "", nextHref);
      }
    },
    [previewState]
  );

  const handleAfterViewRooms = useCallback(() => {
    const target = document.getElementById("rooms-results");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    requestAnimationFrame(() => {
      resultsHeadingRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const handleResetDates = () => {
    lookupAbortRef.current?.abort();
    lastHandledQueryKeyRef.current = "";
    setActiveQuery(null);
    setResult(null);
    setLookupState("idle");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/rooms");
    }
  };

  const roomsToRender =
    lookupState === "available" && result && result.rooms.length > 0
      ? result.rooms
      : catalogRooms.map((room) => ({
          room,
          status: undefined,
          note: undefined,
        }));

  return (
    <>
      <AvailabilityBar
        id="check-availability"
        initialCheckIn={activeQuery?.checkIn || parsed.checkIn}
        initialCheckOut={activeQuery?.checkOut || parsed.checkOut}
        initialAdults={activeQuery?.adults ?? parsed.adults}
        initialChildren={activeQuery?.children ?? parsed.children}
        onResultsReady={handleDialogResultsReady}
        onAfterViewRooms={handleAfterViewRooms}
      />

      <section
        id="rooms-results"
        className="section section--dark"
        aria-label="Available Rooms"
      >
        <div className="site-container">
          <div className="section-header" data-aos="fade-down">
            <h2
              id="rooms-results-heading"
              ref={resultsHeadingRef}
              tabIndex={-1}
              className="section-title"
            >
              Our Accommodation
            </h2>
            <div className="section-rule" />
            <p className="section-subtitle">
              Air-conditioned rooms on Ram Path with attached bathrooms, Wi-Fi,
              and transparent indicative tariffs.
            </p>
          </div>

          {lookupState === "loading" && activeQuery ? (
            <div
              className="availability-status availability-status--loading"
            >
              <BrandedLoader label="Checking availability" compact />
              <div>
                <h3>Availability for your dates</h3>
                <p>
                  {formatReadableDate(activeQuery.checkIn)} to{" "}
                  {formatReadableDate(activeQuery.checkOut)} for{" "}
                  {activeQuery.adults} Adult
                  {activeQuery.adults === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          ) : null}

          {lookupState === "available" && activeQuery ? (
            <div className="rooms-filter-strip" role="status">
              <span>
                Showing available rooms for{" "}
                <strong>
                  {formatReadableDate(activeQuery.checkIn)} –{" "}
                  {formatReadableDate(activeQuery.checkOut)}
                </strong>{" "}
                ({activeQuery.adults} Adult{activeQuery.adults === 1 ? "" : "s"}
                {activeQuery.children > 0
                  ? `, ${activeQuery.children} Child${
                      activeQuery.children === 1 ? "" : "ren"
                    }`
                  : ""}
                )
              </span>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={handleResetDates}
              >
                Show all rooms
              </button>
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
                  {activeQuery ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => void runLookup(activeQuery)}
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

          {!catalogOk ? (
            <div
              className="availability-status availability-status--error"
              role="alert"
            >
              <i className="fas fa-exclamation-circle" aria-hidden="true" />
              <div>
                <h3>Unable to Load Room Catalogue</h3>
                <p>
                  {catalogError ||
                    "Could not reach the hotel server to load published rooms."}
                </p>
                <div className="availability-status__actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={retryingCatalog}
                    onClick={() => void handleRetryCatalog()}
                  >
                    {retryingCatalog ? "Retrying..." : "Retry"}
                  </button>
                  <a href={`tel:${phonePrimary}`} className="btn btn-outline-light">
                    Call Front Desk
                  </a>
                </div>
              </div>
            </div>
          ) : catalogRooms.length === 0 ? (
            <div className="availability-status availability-status--empty">
              <i className="fas fa-bed" aria-hidden="true" />
              <div>
                <h3>No Rooms Are Currently Published</h3>
                <p>
                  Please contact our front desk directly for current room
                  options and bookings.
                </p>
              </div>
            </div>
          ) : lookupState === "no_availability" ? (
            <div
              className="availability-status availability-status--empty"
              role="status"
            >
              <i className="fas fa-calendar-times" aria-hidden="true" />
              <div>
                <h3>No rooms available for these dates</h3>
                <p>
                  All published rooms are sold out for{" "}
                  {activeQuery
                    ? `${formatReadableDate(activeQuery.checkIn)} – ${formatReadableDate(activeQuery.checkOut)}`
                    : "the selected dates"}
                  . Adjust your dates above or send a direct enquiry.
                </p>
                <div className="availability-status__actions">
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={handleResetDates}
                  >
                    Reset Dates
                  </button>
                  <Link
                    href="/contactus#booking-enquiry"
                    className="btn btn-primary"
                  >
                    Send Booking Enquiry
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              {catalogError ? (
                <div
                  className="availability-status availability-status--error"
                  role="alert"
                >
                  <i className="fas fa-exclamation-circle" aria-hidden="true" />
                  <div>
                    <p>
                      {catalogError} Showing the previously loaded rooms.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={retryingCatalog}
                      onClick={() => void handleRetryCatalog()}
                    >
                      {retryingCatalog ? "Retrying..." : "Retry"}
                    </button>
                  </div>
                </div>
              ) : null}
              <div className="rooms-list">
                {roomsToRender.map(({ room, status, note }) => (
                  <RoomCard
                    key={room.slug}
                    room={room}
                    availabilityQuery={activeQuery || undefined}
                    availabilityStatus={status}
                    availabilityNote={note}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
