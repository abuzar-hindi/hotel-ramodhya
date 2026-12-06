"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";
import {
  adminApi,
  ApiError,
  setCsrfToken,
  setOnUnauthorizedHandler,
  SOCKET_URL,
} from "@/lib/api-client";
import { getTodayIso } from "@/lib/dates";
import type { RoomType, StaffUser } from "@/lib/types";

export type SocketStatus = "connected" | "connecting" | "disconnected";

export interface LiveToast {
  id: string;
  title: string;
  message: string;
  href?: string;
}

interface AdminStoreContextValue {
  user: StaffUser | null;
  authChecking: boolean;
  sessionMessage: string | null;
  today: string;
  rooms: RoomType[];
  newEnquiryCount: number;
  socketStatus: SocketStatus;
  refreshVersion: number;
  enquirySignal: number;
  toast: LiveToast | null;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  notifyRoomsChanged: () => Promise<void>;
  notifyEnquiriesChanged: () => Promise<void>;
  notifyBookingsChanged: () => void;
  setNewEnquiryCount: (count: number) => void;
  dismissToast: () => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);
  const [today, setToday] = useState<string>(() => getTodayIso());
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [newEnquiryCount, setNewEnquiryCount] = useState(0);
  const [socketStatus, setSocketStatus] = useState<SocketStatus>("disconnected");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [enquirySignal, setEnquirySignal] = useState(0);
  const [toast, setToast] = useState<LiveToast | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const seenEnquiryIdsRef = useRef<Set<string>>(new Set());

  const loadSharedShellData = useCallback(async () => {
    try {
      const [roomsRes, dashRes] = await Promise.all([
        adminApi.listRooms(),
        adminApi.getDashboard(),
      ]);
      setRooms(roomsRes.items);
      setToday(dashRes.today);
      setNewEnquiryCount(dashRes.counts.newEnquiries);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return;
      }
      console.error("[admin] Failed to refresh shared shell data:", err);
    }
  }, []);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      setUser(null);
      setCsrfToken(null);
      setSessionMessage("Your session expired or was revoked. Please sign in again.");
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setSocketStatus("disconnected");
    });

    return () => setOnUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await adminApi.getSession();
        if (!active) return;
        setCsrfToken(res.csrfToken);
        setUser(res.user);
        setSessionMessage(null);
      } catch {
        if (!active) return;
        setCsrfToken(null);
        setUser(null);
      } finally {
        if (active) setAuthChecking(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Connect single shared Socket.IO client while authenticated
  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setSocketStatus("disconnected");
      return;
    }

    loadSharedShellData();
    setSocketStatus("connecting");

    const socket = io(SOCKET_URL, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 10000,
    });

    socketRef.current = socket;

    const handleConnect = () => {
      setSocketStatus("connected");
      loadSharedShellData();
      setRefreshVersion((v) => v + 1);
    };

    const handleDisconnect = () => {
      setSocketStatus("disconnected");
    };

    const handleConnectError = () => {
      setSocketStatus("disconnected");
    };

    const handleEnquiryCreated = (payload: {
      enquiryId?: string;
      reference?: string;
    }) => {
      const id = payload?.enquiryId;
      if (!id || seenEnquiryIdsRef.current.has(id)) {
        return;
      }
      seenEnquiryIdsRef.current.add(id);

      loadSharedShellData();
      setEnquirySignal((v) => v + 1);
      setRefreshVersion((v) => v + 1);
      setToast({
        id,
        title: "New Website Enquiry",
        message: payload.reference
          ? `Enquiry ${payload.reference} received.`
          : "A guest submitted a new booking enquiry.",
        href: `/enquiries?enquiryId=${encodeURIComponent(id)}`,
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("enquiry:created", handleEnquiryCreated);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadSharedShellData();
        setRefreshVersion((v) => v + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("enquiry:created", handleEnquiryCreated);
      socket.disconnect();
      socketRef.current = null;
      setSocketStatus("disconnected");
    };
  }, [user, loadSharedShellData]);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const res = await adminApi.login(email.trim(), password);
      setCsrfToken(res.csrfToken);
      setUser(res.user);
      setSessionMessage(null);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Sign-in failed.",
      };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      // Clear local session state even if server session already expired
    } finally {
      setCsrfToken(null);
      setUser(null);
      setRooms([]);
      setNewEnquiryCount(0);
      setToast(null);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setSocketStatus("disconnected");
    }
  }, []);

  const notifyRoomsChanged = useCallback(async () => {
    await loadSharedShellData();
    setRefreshVersion((v) => v + 1);
  }, [loadSharedShellData]);

  const notifyEnquiriesChanged = useCallback(async () => {
    await loadSharedShellData();
    setRefreshVersion((v) => v + 1);
  }, [loadSharedShellData]);

  const notifyBookingsChanged = useCallback(() => {
    loadSharedShellData();
    setRefreshVersion((v) => v + 1);
  }, [loadSharedShellData]);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      user,
      authChecking,
      sessionMessage,
      today,
      rooms,
      newEnquiryCount,
      socketStatus,
      refreshVersion,
      enquirySignal,
      toast,
      signIn,
      signOut,
      notifyRoomsChanged,
      notifyEnquiriesChanged,
      notifyBookingsChanged,
      setNewEnquiryCount,
      dismissToast,
    }),
    [
      user,
      authChecking,
      sessionMessage,
      today,
      rooms,
      newEnquiryCount,
      socketStatus,
      refreshVersion,
      enquirySignal,
      toast,
      signIn,
      signOut,
      notifyRoomsChanged,
      notifyEnquiriesChanged,
      notifyBookingsChanged,
      dismissToast,
    ]
  );

  return (
    <AdminStoreContext.Provider value={value}>
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used inside AdminStoreProvider.");
  }
  return ctx;
}
