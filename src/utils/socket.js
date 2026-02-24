import { io } from 'socket.io-client';

let socket;

export const initSocket = (token = null) => {
    // If socket already exists, return it? 
    // Or if token changed, reconnect?

    // For public customer: no auth token usually, or maybe guest token?
    // For restaurant: auth token.

    const URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';

    // Check for existing instance attached to window (HMR protection)
    if (window.viraSocket && window.viraSocket.connected) {
        // If token updated, we might need to reconnect, but for now return existing
        return window.viraSocket;
    }

    const options = {
        transports: ['websocket'],
        reconnection: true,
    };

    if (token) {
        options.auth = { token };
    }

    socket = io(URL, options);
    window.viraSocket = socket; // Save to window

    socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
        console.log('Socket disconnected');
    });

    return socket;
};

export const getSocket = () => {
    if (!socket) return initSocket();
    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
