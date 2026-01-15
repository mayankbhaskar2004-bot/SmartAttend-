'use client';

import { useAppContext } from '@/context/AppContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';

export default function StudentDashboard() {
    const { user, subjects, joinedSubjects, joinSubject, logout } = useAppContext();
    const router = useRouter();
    const { success, error } = useToast();

    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [joinCode, setJoinCode] = useState('');

    useEffect(() => {
        if (!user || user.role !== 'student') {
            router.push('/');
        }
    }, [user, router]);

    const handleLogout = () => {
        logout();
        success('See you later!');
    };

    if (!user) return null;

    const mySubjectIds = joinedSubjects.filter(j => j.studentId === user.id).map(j => j.subjectId);
    const mySubjects = subjects.filter(s => mySubjectIds.includes(s.id));

    const handleJoin = () => {
        if (!joinCode) {
            error("Please enter a code");
            return;
        }

        // Logic to extract ID if a Full Link is pasted
        let subjectId = joinCode.trim();
        if (subjectId.includes('/student/join/')) {
            const parts = subjectId.split('/student/join/');
            subjectId = parts[1]; // Get 'sub_123...'
        }

        const isSuccess = joinSubject(subjectId);
        if (isSuccess) {
            setIsJoinModalOpen(false);
            setJoinCode('');
            success('Joined class successfully!');
        } else {
            error("Invalid Subject Code or Link");
        }
    };

    return (
        <div className="min-h-full bg-slate-50/50 flex flex-col">
            {/* Header */}
            <div className="bg-white p-6 pb-12 rounded-b-[2.5rem] shadow-sm z-10 border-b border-slate-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase">Hello,</p>
                        <h1 className="text-2xl font-bold text-slate-800 mt-1">{user.name}</h1>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => router.push('/settings')} className="text-slate-400 p-2 hover:bg-slate-50 hover:text-slate-600 rounded-full transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                            </svg>
                        </button>
                        <button onClick={handleLogout} className="text-xs text-red-500 font-bold px-3 py-1 rounded-full bg-red-50 hover:bg-red-100 transition-colors self-center">
                            Logout
                        </button>
                    </div>
                </div>

                {/* Current Status Card */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 p-6 rounded-3xl text-white shadow-xl shadow-emerald-500/30 transform transition-transform hover:scale-[1.02]">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-semibold opacity-90 text-xs uppercase tracking-widest mb-1">Status</h3>
                            <p className="text-2xl font-bold">You are free!</p>
                        </div>
                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-white/80 text-sm mt-4 font-medium">No ongoing classes right now.</p>
                </div>
            </div>

            <div className="flex-1 p-6 flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-800">Joined Subjects</h2>
                    <button onClick={() => setIsJoinModalOpen(true)} className="text-xs font-bold text-student bg-student-bg px-4 py-2 rounded-full hover:bg-student/20 transition-colors flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                        </svg>
                        Join New
                    </button>
                </div>

                <div className="grid gap-4 pb-20">
                    {mySubjects.length === 0 ? (
                        <div className="text-center py-16 text-slate-400">
                            <p className="text-sm font-medium">You haven't joined any subjects yet.</p>
                        </div>
                    ) : (
                        mySubjects.map((subject, idx) => (
                            <Card
                                key={subject.id}
                                className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all duration-300 ring-1 ring-slate-900/5 cursor-pointer"
                                onClick={() => router.push(`/student/subject/${subject.id}`)}
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <CardContent className="p-5 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                                    <div className="flex gap-4 items-center">
                                        <div className="w-12 h-12 rounded-2xl bg-student/10 text-student flex items-center justify-center font-bold text-lg">
                                            {subject.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800">{subject.name}</h3>
                                            <p className="text-xs text-slate-500 font-bold mt-0.5">{subject.semester}</p>
                                        </div>
                                    </div>
                                    <div className="text-slate-300">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                        </svg>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {/* Join Class Modal */}
            <Modal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} title="Join Class">
                <div className="pt-2 space-y-6">
                    <Input
                        label="Class Code or Link"
                        placeholder="Paste code here..."
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                    />
                    <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex gap-4 items-start">
                        <div className="bg-blue-100 p-2 rounded-full text-blue-600 shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="text-xs text-blue-800 leading-relaxed font-medium">
                            Ask your professor for the unique class code (e.g., <span className="font-mono bg-blue-100 px-1 rounded">SUB_101</span>) to join their subject.
                        </p>
                    </div>
                    <Button fullWidth variant="student" onClick={handleJoin} className="h-12 shadow-xl shadow-student/20">
                        Join Class
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
