import { createContext, useContext, useEffect, useState } from "react";
import { useApp } from "./AppContext";
import config from "../api/config";
import { toast } from 'react-hot-toast';

// Real-time chat over Socket.IO needs a long-lived server. The production
// API runs on serverless hosting (no WebSockets), so sockets are OFF by
// default and the UI polls instead (see ChatWindow / RecentChatsSidebar).
// Set VITE_ENABLE_SOCKET=true only when the backend runs on a long-lived host.
const SOCKETS_ENABLED = import.meta.env.VITE_ENABLE_SOCKET === 'true';

//Context
const SocketContext = createContext({chatSocket: null});
export const useSocket = () => useContext(SocketContext);

export default function SocketContextWrapper({children}) {
    const [chatSocket, setChatSocket] = useState(null);
    const authState = useApp();
    const isAuthenticated = authState.isAuthenticated;

    useEffect(() => {
        if (!SOCKETS_ENABLED || !isAuthenticated) return undefined;

        let socket;
        let cancelled = false;

        // Loaded lazily so the socket.io client stays out of the main bundle.
        import("socket.io-client").then(({ io }) => {
            if (cancelled) return;
            socket = io(config.baseurl, {
                reconnection: true,
                reconnectionAttempts: 8,
                reconnectionDelay: 2000,
                transports: ["websocket"],
                auth: { token: localStorage.getItem("token") },
            });

            socket.on("connect", () => setChatSocket(socket));
            socket.on("disconnect", () => setChatSocket(null));
            socket.on('notification:new', (notification) => {
                toast(notification?.message || 'You have a new notification!', { icon: '🔔' });
            });
        });

        return () => {
            cancelled = true;
            if (socket) socket.disconnect();
            setChatSocket(null);
        };
    }, [isAuthenticated]);

    return (
        <SocketContext.Provider value={{chatSocket}}>
            {children}
        </SocketContext.Provider>
    );
}
