import React from 'react';

export function MobileWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="w-full max-w-md min-h-screen bg-background shadow-2xl relative flex flex-col md:my-8 md:rounded-[2.5rem] md:overflow-hidden md:border-[8px] md:border-white ring-1 ring-black/5 bg-slate-50/50 backdrop-blur-3xl">
            {/* Mobile Frame Decoration (Visible only on desktop md+) */}
            <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-black rounded-b-3xl z-50"></div>

            {/* Screen Content */}
            <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/90 w-full relative">
                {children}
            </div>
        </div>
    );
}
