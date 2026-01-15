'use client';

import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { useState } from 'react';

export default function SettingsPage() {
    const router = useRouter();
    const { logout, user } = useAppContext();
    const { success } = useToast();
    const [locationEnabled, setLocationEnabled] = useState(true);

    const handleLogout = () => {
        logout();
        success('Logged out successfully');
    };

    return (
        <div className="min-h-full bg-slate-50 flex flex-col">
            <div className="bg-white p-6 pb-4 shadow-sm flex items-center gap-4 z-10">
                <button onClick={() => router.back()} className="text-slate-400 hover:bg-slate-50 p-2 -ml-2 rounded-full transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">Settings</h1>
            </div>

            <div className="p-6 space-y-8 flex-1 overflow-y-auto no-scrollbar">
                {/* Profile Section */}
                <div className="flex items-center gap-5 p-5 bg-white rounded-2xl shadow-sm border border-slate-100">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-400 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-blue-200">
                        {user?.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">{user?.name}</h3>
                        <p className="text-sm text-slate-500 capitalize font-medium">{user?.role} Account</p>
                    </div>
                    <button className="ml-auto text-primary text-sm font-bold bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                        Edit
                    </button>
                </div>

                {/* General Settings */}
                <div>
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3 ml-2">General</h4>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100 divide-y divide-slate-50">
                        {/* Item */}
                        <button className="w-full text-left p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="bg-slate-100 p-2.5 rounded-xl text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                                    </svg>
                                </div>
                                <span className="text-sm font-semibold text-slate-700">Notifications</span>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-slate-300">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                        </button>

                        {/* Item Toggle */}
                        <div className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="bg-slate-100 p-2.5 rounded-xl text-slate-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                    </svg>
                                </div>
                                <span className="text-sm font-semibold text-slate-700">Location Access</span>
                            </div>
                            <div
                                className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors duration-300 ${locationEnabled ? 'bg-success' : 'bg-slate-200'}`}
                                onClick={() => setLocationEnabled(!locationEnabled)}
                            >
                                <div className={`bg-white w-5 h-5 rounded-full shadow-md transition-transform duration-300 ${locationEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                            </div>
                        </div>

                        {/* Item */}
                        <button className="w-full text-left p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="bg-slate-100 p-2.5 rounded-xl text-slate-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                                    </svg>
                                </div>
                                <span className="text-sm font-semibold text-slate-700">About SmartAttend</span>
                            </div>
                        </button>
                    </div>
                </div>

                <Button variant="outline" fullWidth className="text-red-500 border-red-100 bg-red-50 hover:bg-red-100 hover:border-red-200 mt-auto h-14 font-bold" onClick={handleLogout}>
                    Log Out
                </Button>

                <p className="text-center text-[10px] text-slate-300 font-medium">Version 1.0.0 • SmartAttend Inc.</p>
            </div>
        </div>
    );
}
