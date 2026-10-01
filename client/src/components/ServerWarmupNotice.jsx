import React from 'react';

const ServerWarmupNotice = ({ isVisible }) => {
    if (!isVisible) return null;

    return (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-lg animate-bounce-short">
            <div className="bg-slate-900/95 backdrop-blur-md border border-emerald-500/30 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
                <div className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </div>
                <div className="flex-1 text-xs sm:text-sm">
                    <p className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <span>⚡</span> Server Waking Up
                    </p>
                    <p className="text-slate-300 text-[11px] sm:text-xs mt-0.5 leading-snug">
                        Free tier backend host is starting up after inactivity. Initial load may take ~15-20 seconds.
                    </p>
                </div>
                <div className="shrink-0">
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-emerald-400 border-t-transparent"></div>
                </div>
            </div>
        </div>
    );
};

export default ServerWarmupNotice;
