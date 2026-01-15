'use client';

import React, { use } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';

export default function StudentSubjectPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const { subjects, getStudentAttendance } = useAppContext();
    const router = useRouter();
    const { info } = useToast();

    const subject = subjects.find(s => s.id === id);

    if (!subject) return <div>Subject not found</div>;

    const { present, total, history } = getStudentAttendance(id);
    const percentage = total === 0 ? 100 : Math.round((present / total) * 100);

    // Gradient based on percentage
    const gradient = percentage >= 75 ? 'from-student to-emerald-400' : percentage >= 60 ? 'from-yellow-400 to-orange-400' : 'from-red-500 to-rose-400';

    return (
        <div className="min-h-full bg-white flex flex-col">
            {/* Header with Score Card */}
            <div className={`bg-gradient-to-br ${gradient} p-8 pb-16 rounded-b-[3rem] shadow-xl text-white relative overflow-hidden transition-all duration-500`}>
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                        <button onClick={() => router.back()} className="text-white/80 hover:text-white p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                            </svg>
                        </button>
                        <div>
                            <h1 className="text-xl font-bold leading-tight line-clamp-1">{subject.name}</h1>
                            <p className="text-white/80 text-sm font-medium">{subject.semester}</p>
                        </div>
                    </div>

                    <div className="flex items-end justify-between px-2">
                        <div className="flex flex-col">
                            <span className="text-6xl font-extrabold tracking-tighter">{percentage}%</span>
                            <span className="opacity-90 text-sm font-bold uppercase tracking-widest mt-1">Attendance</span>
                        </div>
                        <div className="text-right bg-white/20 px-4 py-3 rounded-2xl backdrop-blur-md border border-white/20">
                            <div className="flex items-baseline gap-1 justify-end">
                                <span className="text-2xl font-bold">{present}</span>
                                <span className="text-sm opacity-80">/ {total}</span>
                            </div>
                            <p className="opacity-90 text-[10px] font-bold uppercase tracking-wider">Classes</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 p-6 -mt-8 relative z-20">
                <div className="bg-white rounded-[2rem] shadow-lg border border-slate-100 p-6 min-h-[400px]">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="font-bold text-slate-800 text-lg">History</h2>
                        <button onClick={() => info("Syncing latest data...")} className="text-slate-400 hover:text-student transition-colors p-2 hover:bg-slate-50 rounded-full">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-0 relative">
                        {/* Timeline Line */}
                        <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-slate-100"></div>

                        {history.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <span className="text-2xl">📅</span>
                                </div>
                                <p className="text-slate-400 font-medium">No classes yet.</p>
                            </div>
                        ) : (
                            history.map((record, i) => (
                                <div key={i} className="flex items-center justify-between py-4 relative group">
                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-sm ${record.status === 'present' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                                            {record.status === 'present' ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                                </svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-slate-800 font-bold text-sm">Lecture {i + 1}</p>
                                            <p className="text-slate-400 text-xs font-medium">{record.date}</p>
                                        </div>
                                    </div>
                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${record.status === 'present' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                                        {record.status === 'present' ? 'Present' : 'Absent'}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
