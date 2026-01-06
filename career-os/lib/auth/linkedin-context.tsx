
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

interface LinkedInContextType {
    isConnected: boolean;
    isConnecting: boolean;
    connect: () => Promise<void>;
    disconnect: () => void;
}

const LinkedInContext = createContext<LinkedInContextType | undefined>(undefined);

export function LinkedInProvider({ children }: { children: React.ReactNode }) {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    useEffect(() => {
        // Load persisted state
        const stored = localStorage.getItem("linkedin_connected");
        if (stored === "true") {
            setIsConnected(true);
        }
    }, []);

    const connect = async () => {
        setIsConnecting(true);
        // Simulate OAuth delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsConnected(true);
        setIsConnecting(false);
        localStorage.setItem("linkedin_connected", "true");
        // We could trigger a toast here if we had access to the toaster
        console.log("LinkedIn Connected successfully via MCP Mock");
    };

    const disconnect = () => {
        setIsConnected(false);
        localStorage.removeItem("linkedin_connected");
    };

    return (
        <LinkedInContext.Provider value={{ isConnected, isConnecting, connect, disconnect }}>
            {children}
        </LinkedInContext.Provider>
    );
}

export function useLinkedIn() {
    const context = useContext(LinkedInContext);
    if (!context) {
        throw new Error("useLinkedIn must be used within a LinkedInProvider");
    }
    return context;
}
