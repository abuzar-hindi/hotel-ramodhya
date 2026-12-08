import type { Server as HttpServer } from "node:http";
import { Server as SocketIOServer, type Socket } from "socket.io";
import { env } from "../config/env.js";
import {
  extractCookieValue,
  resolveActiveAdminSession,
} from "../middleware/auth.js";

let ioInstance: SocketIOServer | null = null;

interface AdminSocket extends Socket {
  data: {
    adminId?: string;
    sessionId?: string;
  };
}

export function attachSocketServer(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    cors: {
      origin: (origin, callback) => {
        if (!origin) {
          callback(new Error("Origin required"));
          return;
        }
        const normalized = origin.replace(/\/+$/, "");
        if (env.allowedAdminOrigins.includes(normalized)) {
          callback(null, true);
        } else {
          callback(new Error("Origin not allowed"));
        }
      },
      credentials: true,
    },
  });

  io.use(async (socket: AdminSocket, next) => {
    try {
      const origin = socket.handshake.headers.origin?.replace(/\/+$/, "");
      if (!origin || !env.allowedAdminOrigins.includes(origin)) {
        next(new Error("Forbidden origin"));
        return;
      }

      const rawToken = extractCookieValue(
        socket.handshake.headers.cookie,
        env.sessionCookieName
      );
      if (!rawToken) {
        next(new Error("Authentication required"));
        return;
      }

      const resolved = await resolveActiveAdminSession(rawToken);
      if (!resolved) {
        next(new Error("Session expired or revoked"));
        return;
      }

      socket.data.adminId = resolved.admin._id.toString();
      socket.data.sessionId = resolved.session._id.toString();
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket: AdminSocket) => {
    const adminId = socket.data.adminId;
    const sessionId = socket.data.sessionId;
    if (!adminId || !sessionId) {
      socket.disconnect(true);
      return;
    }

    socket.join("admins");
    socket.join(`admin:${adminId}`);
    socket.join(`session:${sessionId}`);
  });

  ioInstance = io;
  return io;
}

export function emitEnquiryCreated(payload: {
  enquiryId: string;
  reference: string;
  createdAt: string;
}): void {
  if (!ioInstance) return;
  ioInstance.to("admins").emit("enquiry:created", payload);
}

export function disconnectSessionSockets(sessionId: string): void {
  if (!ioInstance) return;
  ioInstance.in(`session:${sessionId}`).disconnectSockets(true);
}

export function disconnectAdminUserSockets(adminId: string): void {
  if (!ioInstance) return;
  ioInstance.in(`admin:${adminId}`).disconnectSockets(true);
}
