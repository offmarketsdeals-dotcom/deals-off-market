import { createContext, useContext, useEffect, useState } from "react";
import { useApp } from "./AppContext";
import { io } from "socket.io-client";
import config from "../api/config";
import { toast } from 'react-hot-toast';


//Context
const SocketContext = createContext({chatSocket: null});
export const useSocket = () => useContext(SocketContext);

export default function SocketContextWrapper({children}) {
    const [chatSocket, setChatSocket] = useState(null);
    const authState = useApp();

    useEffect(() => {
        if(authState.isAuthenticated && !chatSocket) {
            const newSocket = io(config.baseurl, {
                reconnection: true,
                autoConnect: true,
                reconnectionAttempts: 8,
                reconnectionDelay: 2000, 
                transports: ["websocket"], 
                auth: {
                    token: localStorage.getItem("token"),
                },
            });

             //Events
            newSocket.on("connect", () => {
                console.log("Connected to Chat server");
                setChatSocket(newSocket);
            });
            newSocket.on('disconnect', err => {
                console.log(err);
                setChatSocket(null);
            });   
            // Listen for real-time notifications
            newSocket.on('notification:new', (notification) => {
                if (notification && notification.message) {
                    toast(notification.message, { icon: '🔔' });
                } else {
                    toast('You have a new notification!', { icon: '🔔' });
                }
            });
        }

        if(chatSocket) {
            return () => {
                chatSocket.disconnect();
                setChatSocket(null);
            };
        }
    }, [authState.isAuthenticated, chatSocket]);

    return (
        <SocketContext.Provider value={{chatSocket}}>
            {children}
        </SocketContext.Provider>
    );
}