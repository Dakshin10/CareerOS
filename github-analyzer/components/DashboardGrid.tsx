import { ReactNode } from "react";

export function DashboardGrid({ children }: { children: ReactNode }) {
    return (
        <div className="dashboard-grid w-full max-w-[100vw] overflow-x-hidden">
            {children}
        </div>
    );
}

export function GridSection({
    children,
    className = ""
}: {
    children: ReactNode,
    className?: string
}) {
    return (
        <div className={`flex flex-col gap-6 ${className}`}>
            {children}
        </div>
    );
}
