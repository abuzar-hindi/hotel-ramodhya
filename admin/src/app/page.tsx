"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/components/AdminStoreProvider";
import {
  BookingDetailModal,
  BookingFormModal,
} from "@/components/BookingModal";
import { RefreshingIndicator, SectionLoader } from "@/components/LoadingState";
import {
  AvailabilityStatusBadge,
  BookingStatusBadge,
  EnquiryStatusBadge,
} from "@/components/StatusBadge";
import { adminApi } from "@/lib/api-client";
import { addDays, formatDisplayDate, formatShortDate } from "@/lib/dates";
import type { Booking, DashboardResponse } from "@/lib/types";

export default function DashboardPage() {
  const { rooms, refreshVersion, setNewEnquiryCount } = useAdminStore();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newBookingOpen, setNewBookingOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.getDashboard();
      setData(res);
      setNewEnquiryCount(res.counts.newEnquiries);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [setNewEnquiryCount]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, refreshVersion]);

  const getRoomName = (roomTypeId: string, fallback?: string) =>
    rooms.find((r) => r.id === roomTypeId)?.name || fallback || "Room Type";

  if (loading && !data) {
    return (
        <div className="panel">
          <SectionLoader label="Loading front desk dashboard..." rows={5} />
        </div>
        );
  }

        if (error && !data) {
    return (
        <div className="panel panel__body">
          <div className="alert alert--error" role="alert">
            {error}
          </div>
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginTop: 12 }}
            onClick={() => void loadDashboard()}
          >
            Retry
          </button>
        </div>
        );
  }

        if (!data) return null;

        const tomorrow = addDays(data.today, 1);
        const todayDeskMovements = [
    ...data.arrivalsToday.map((b) => ({kind: "Arrival" as const, booking: b })),
    ...data.departuresToday.map((b) => ({
          kind: "Departure" as const,
        booking: b,
    })),
        ];

        return (
        <>
          <div className="page-head">
            <div>
              <h1 className="page-head__title">Dashboard</h1>
            </div>
            <div className="page-head__actions">
              {loading ? <RefreshingIndicator label="Refreshing dashboard" /> : null}
              <Link href="/availability" className="btn btn-outline">
                Check Availability
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setNewBookingOpen(true)}
              >
                New Booking
              </button>
            </div>
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          {feedback ? (
            <div className="alert alert--success" role="status">
              {feedback}
            </div>
          ) : null}

          <section className="kpi-grid" aria-label="Today's front desk summary">
            <Link href="/bookings?filter=arrivals_today" className="kpi-card">
              <span className="kpi-card__label">Today&apos;s Arrivals</span>
              <span className="kpi-card__value">{data.counts.arrivalsToday}</span>
              <span className="kpi-card__link">View arrivals &rarr;</span>
            </Link>

            <Link href="/bookings?filter=departures_today" className="kpi-card">
              <span className="kpi-card__label">Today&apos;s Departures</span>
              <span className="kpi-card__value">{data.counts.departuresToday}</span>
              <span className="kpi-card__link">View departures &rarr;</span>
            </Link>

            <Link href="/bookings?filter=upcoming" className="kpi-card">
              <span className="kpi-card__label">Upcoming Confirmed</span>
              <span className="kpi-card__value">
                {data.counts.upcomingConfirmed}
              </span>
              <span className="kpi-card__link">View confirmed &rarr;</span>
            </Link>

            <Link href="/enquiries?status=new" className="kpi-card">
              <span className="kpi-card__label">New Enquiries</span>
              <span className="kpi-card__value">{data.counts.newEnquiries}</span>
              <span className="kpi-card__link">Respond to enquiries &rarr;</span>
            </Link>
          </section>

          <div className="dashboard-split">
            <section className="panel" aria-labelledby="today-desk-heading">
              <div className="panel__head">
                <div>
                  <h2 id="today-desk-heading" className="panel__title">
                    Today&apos;s Arrivals &amp; Departures
                  </h2>
                </div>
                <Link href="/bookings" className="btn btn-outline btn-sm">
                  All Bookings
                </Link>
              </div>

              {todayDeskMovements.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__title">
                    No arrivals or departures today
                  </div>
                  <p>Confirmed check-ins and check-outs for today appear here.</p>
                </div>
              ) : (
                <div className="simple-list">
                  {todayDeskMovements.map(({ kind, booking }) => (
                    <div
                      key={`${kind}-${booking.id}`}
                      className="simple-list__item"
                    >
                      <div style={{ minWidth: 0 }}>
                        <div className="cell-primary">
                          {booking.guestName}{" "}
                          <span
                            className={`badge ${kind === "Arrival" ? "badge--new" : "badge--closed"
                              }`}
                            style={{ marginLeft: 6 }}
                          >
                            {kind}
                          </span>
                        </div>
                        <div className="cell-secondary">
                          {booking.reference} · {booking.quantity} ×{" "}
                          {getRoomName(booking.roomTypeId)} ·{" "}
                          {formatShortDate(booking.checkIn)} –{" "}
                          {formatShortDate(booking.checkOut)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="panel" aria-labelledby="tonight-inventory-heading">
              <div className="panel__head">
                <div>
                  <h2 id="tonight-inventory-heading" className="panel__title">
                    Tonight&apos;s Room Availability
                  </h2>
                </div>
                <Link href="/availability" className="btn btn-outline btn-sm">
                  Full Check
                </Link>
              </div>

              <div className="simple-list">
                {data.tonightAvailability.map((item) => (
                  <div key={item.roomTypeId} className="simple-list__item">
                    <div style={{ minWidth: 0 }}>
                      <div className="cell-primary">
                        {item.name}
                        {!item.isPublished ? (
                          <span
                            className="badge badge--hidden"
                            style={{ marginLeft: 6 }}
                          >
                            Hidden
                          </span>
                        ) : null}
                      </div>
                      <div className="cell-secondary">
                        {item.maxBooked} booked of {item.totalRooms} total
                      </div>
                    </div>
                    <AvailabilityStatusBadge
                      status={item.status}
                      available={item.available}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="panel" aria-labelledby="recent-enquiries-heading">
            <div className="panel__head">
              <div>
                <h2 id="recent-enquiries-heading" className="panel__title">
                  Recent Website Enquiries
                </h2>
              </div>
              <Link href="/enquiries" className="btn btn-outline btn-sm">
                View All Enquiries
              </Link>
            </div>

            {data.recentEnquiries.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__title">No enquiries yet</div>
                <p>Website reservation requests will appear here.</p>
              </div>
            ) : (
              <>
                <div className="table-wrap desktop-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Guest</th>
                        <th>Stay Dates</th>
                        <th>Preferred Room</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentEnquiries.map((enq) => (
                        <tr key={enq.id}>
                          <td>
                            <div className="cell-primary">{enq.guestName}</div>
                            <div className="cell-secondary">
                              {enq.reference} · {enq.phone}
                            </div>
                          </td>
                          <td>
                            <div>
                              {formatShortDate(enq.checkIn)} –{" "}
                              {formatShortDate(enq.checkOut)}
                            </div>
                            <div className="cell-secondary">
                              {enq.adults} Adult(s)
                              {enq.children > 0
                                ? `, ${enq.children} Child(ren)`
                                : ""}
                            </div>
                          </td>
                          <td>
                            {getRoomName(enq.roomTypeId, enq.preferredRoomName)}
                          </td>
                          <td>
                            <EnquiryStatusBadge status={enq.status} />
                          </td>
                          <td>
                            <Link
                              href={`/enquiries?enquiryId=${enq.id}`}
                              className="btn btn-outline btn-sm"
                            >
                              Open
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mobile-card-list">
                  {data.recentEnquiries.map((enq) => (
                    <div key={enq.id} className="record-card">
                      <div className="record-card__top">
                        <div>
                          <div className="cell-primary">{enq.guestName}</div>
                          <div className="cell-secondary">
                            {enq.reference} · {enq.phone}
                          </div>
                        </div>
                        <EnquiryStatusBadge status={enq.status} />
                      </div>
                      <div className="record-card__meta">
                        <div className="record-card__kv">
                          <span className="record-card__k">Stay Dates</span>
                          <span className="record-card__v">
                            {formatShortDate(enq.checkIn)} –{" "}
                            {formatShortDate(enq.checkOut)}
                          </span>
                        </div>
                        <div className="record-card__kv">
                          <span className="record-card__k">Room Type</span>
                          <span className="record-card__v">
                            {getRoomName(enq.roomTypeId, enq.preferredRoomName)}
                          </span>
                        </div>
                      </div>
                      <div className="record-card__actions">
                        <Link
                          href={`/enquiries?enquiryId=${enq.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Review Enquiry
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="panel" aria-labelledby="recent-bookings-heading">
            <div className="panel__head">
              <div>
                <h2 id="recent-bookings-heading" className="panel__title">
                  Upcoming Confirmed Stays
                </h2>
              </div>
              <Link
                href="/bookings?filter=upcoming"
                className="btn btn-outline btn-sm"
              >
                Manage Bookings
              </Link>
            </div>

            {data.upcomingConfirmed.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__title">
                  No upcoming confirmed stays
                </div>
              </div>
            ) : (
              <div className="simple-list">
                {data.upcomingConfirmed.map((bk) => (
                  <div key={bk.id} className="simple-list__item">
                    <div style={{ minWidth: 0 }}>
                      <div className="cell-primary">
                        {bk.guestName}{" "}
                        <span
                          className="cell-secondary"
                          style={{ fontWeight: 400 }}
                        >
                          ({bk.reference})
                        </span>
                      </div>
                      <div className="cell-secondary">
                        {formatShortDate(bk.checkIn)} – {formatShortDate(bk.checkOut)}{" "}
                        · {bk.quantity} × {getRoomName(bk.roomTypeId)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <BookingStatusBadge stayStatus={bk.stayStatus} />
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedBooking(bk)}
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <BookingFormModal
            open={newBookingOpen}
            onClose={() => setNewBookingOpen(false)}
            onCreated={(created) => {
              setFeedback(
                `Booking ${created.reference} confirmed for ${created.guestName}.`
              );
              void loadDashboard();
            }}
          />

          <BookingDetailModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onUpdated={(msg) => {
              setFeedback(msg);
              void loadDashboard();
            }}
          />
        </>
        );
}
