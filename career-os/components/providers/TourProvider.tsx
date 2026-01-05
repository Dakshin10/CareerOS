"use client";

import { createContext, useContext, useState, PropsWithChildren, useEffect } from "react";
import { TourOverlay } from "@/components/tour/TourOverlay";
import { TOURS } from "@/lib/tours";

type TourType = keyof typeof TOURS;

interface TourContextType {
    startTour: (tourId: TourType) => void;
    currentTour: TourType | null;
}

const TourContext = createContext<TourContextType>({
    startTour: () => { },
    currentTour: null,
});

export const useTour = () => useContext(TourContext);

export function TourProvider({ children }: PropsWithChildren) {
    const [currentTour, setCurrentTour] = useState<TourType | null>(null);

    const startTour = (tourId: TourType) => {
        // Check if already seen
        const seen = localStorage.getItem(`tour_${tourId}_seen`);
        console.log(`[Tour] Attempting start: ${tourId}, Seen: ${seen}`);
        if (!seen) {
            console.log(`[Tour] Starting ${tourId}`);
            setCurrentTour(tourId);
        }
    };

    const handleComplete = () => {
        if (currentTour) {
            localStorage.setItem(`tour_${currentTour}_seen`, "true");
            setCurrentTour(null);
        }
    };

    return (
        <TourContext.Provider value={{ startTour, currentTour }}>
            {children}
            {currentTour && (
                <TourOverlay
                    steps={[...TOURS[currentTour]]}
                    isOpen={!!currentTour}
                    onComplete={handleComplete}
                    onSkip={handleComplete}
                />
            )}
        </TourContext.Provider>
    );
}
