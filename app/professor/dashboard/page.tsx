'use client';

import { useAppContext } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useToast } from '@/context/ToastContext';

export default function ProfessorDashboard() {
    const { user, subjects, classes, logout } = useAppContext();
    const router = useRouter();
    const { success } = useToast();

    useEffect(() => {
        if (!user || user.role !== 'professor') {
            router.push('/');
        }
    }, [user, router]);

    const handleLogout = () => {
        logout();
        success('Logged out successfully');
    };

    if (!user) return null;

    const mySubjects = subjects.filter(sub => sub.professorId === user.id);

    const myClasses = classes.filter(c => mySubjects.some(s => s.id === c.subjectId));

    // Calculate scheduled classes for the current ongoing week
    const now = new Date(); // Current date (2026-01-12)
    // Find start of week (Sunday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    // Find end of week (Saturday)
    const endOfWeek = new Date(now);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const classesThisWeek = myClasses.filter(c => {
        if (c.status !== 'scheduled') return false;
        const cDate = new Date(c.date);
        return cDate >= startOfWeek && cDate <= endOfWeek;
    }).length;

    return (
        <div className="min-h-full bg-slate-50/50 flex flex-col">
            {/* Header */}
            <div className="bg-white p-6 pb-10 rounded-b-[2.5rem] shadow-sm z-10 border-b border-slate-100">
                <div className="flex justify-between items-start mb-6">
                    <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                        <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Welcome back,</p>
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight mt-1">Prof. {user.name.split(' ')[0]}</h1>
                    </div>
                    <button onClick={handleLogout} className="text-xs text-slate-500 font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors">
                        LOGOUT
                    </button>
                </div>

                <div className="flex gap-4 mt-2 overflow-x-auto no-scrollbar pb-2 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                    <div className="bg-gradient-to-br from-professor to-violet-600 p-5 rounded-2xl min-w-[150px] shadow-lg shadow-professor/25 text-white transform hover:scale-105 transition-transform duration-300">
                        <p className="text-4xl font-extrabold">{mySubjects.length}</p>
                        <p className="opacity-80 text-xs font-semibold uppercase tracking-wider mt-1">Active Subjects</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl min-w-[150px] shadow-sm border border-slate-100 transform hover:scale-105 transition-transform duration-300">
                        <p className="text-slate-800 text-4xl font-extrabold">{classesThisWeek}</p>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mt-1">Classes This Week</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 p-6 flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        Your Subjects
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-extrabold">{mySubjects.length}</span>
                    </h2>
                    <Button size="sm" variant="professor" className="rounded-full px-5 shadow-none hover:shadow-lg transition-all" onClick={() => router.push('/professor/add-subject')}>
                        + Add New
                    </Button>
                </div>

                <div className="grid gap-4 pb-20">
                    {mySubjects.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">📚</span>
                            </div>
                            <p className="text-slate-500 font-medium">No subjects yet.</p>
                            <p className="text-xs text-slate-400 mt-1">Add one to get started.</p>
                        </div>
                    ) : (
                        mySubjects.map((subject, idx) => (
                            <Card
                                key={subject.id}
                                className="overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-300 ring-1 ring-slate-900/5 group"
                                onClick={() => router.push(`/professor/subject/${subject.id}`)}
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <CardContent className="p-0 flex justify-between items-stretch">
                                    <div className="p-6 flex-1 bg-gradient-to-r from-white to-slate-50/30">
                                        <h3 className="font-bold text-lg text-slate-800 group-hover:text-professor transition-colors">{subject.name}</h3>
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-2 bg-slate-100 inline-block px-2 py-1 rounded-md">{subject.semester}</p>
                                    </div>
                                    <div className="bg-slate-50 w-16 flex items-center justify-center group-hover:bg-professor group-hover:text-white transition-colors duration-300">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                        </svg>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
