'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';

export default function MarkAttendancePage({ params }: { params: Promise<{ classId: string }> }) {
    const { classId } = use(params);
    const { user, classes, subjects, joinedSubjects, markAttendance } = useAppContext();
    const router = useRouter();
    const { success, error } = useToast();
    const [status, setStatus] = useState<'loading' | 'ready' | 'success' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');
    const [sessionDetails, setSessionDetails] = useState<{ subjectName: string, date: string, time: string } | null>(null);

    useEffect(() => {
        if (!user) {
            // Wait for auth or redirect
            // In a real app we'd redirect to login with return_url
            // Here we assume if user is null they need to login
            router.push('/');
            return;
        }

        if (user.role !== 'student') {
            setStatus('error');
            setErrorMessage('Only students can mark attendance.');
            return;
        }

        const classSession = classes.find(c => c.id === classId);
        if (!classSession) {
            setStatus('error');
            setErrorMessage('Invalid Class Link. Session not found.');
            return;
        }

        // Check if student joined the subject
        const isJoined = joinedSubjects.some(j => j.studentId === user.id && j.subjectId === classSession.subjectId);
        if (!isJoined) {
            setStatus('error');
            setErrorMessage('You are not registered for this subject. Please join the subject first.');
            return;
        }

        const subject = subjects.find(s => s.id === classSession.subjectId);
        setSessionDetails({
            subjectName: subject?.name || 'Unknown Subject',
            date: classSession.date,
            time: `${classSession.startTime} - ${classSession.endTime}`
        });

        setStatus('ready');
    }, [user, classId, classes, joinedSubjects, subjects, router]);

    const handleConfirm = () => {
        if (!user?.rollNumber) {
            error("Roll number missing");
            return;
        }

        const ok = markAttendance(classId, user.rollNumber);
        if (ok) {
            setStatus('success');
            success("Attendance Marked Successfully!");
            setTimeout(() => {
                router.push('/student/dashboard');
            }, 2000);
        } else {
            setStatus('error');
            setErrorMessage('Attendance already marked or failed.');
        }
    };

    return (
        <div className="min-h-full flex flex-col items-center justify-center p-6 bg-slate-50">
            <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center">
                {status === 'loading' && <p className="text-slate-500 animate-pulse">Verifying Link...</p>}

                {status === 'error' && (
                    <div className="text-red-500 mb-4">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
                        <p>{errorMessage}</p>
                        <Button variant="secondary" className="mt-6" onClick={() => router.push('/')}>Go Home</Button>
                    </div>
                )}

                {status === 'ready' && sessionDetails && (
                    <div className="animate-in zoom-in duration-300">
                        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                            📍
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 mb-2">Mark Attendance</h1>
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 text-left space-y-2">
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Class Details</p>
                            <p className="font-bold text-lg text-slate-800">{sessionDetails.subjectName}</p>
                            <div className="flex gap-4 text-sm text-slate-600">
                                <span>📅 {sessionDetails.date}</span>
                                <span>⏰ {sessionDetails.time}</span>
                            </div>
                        </div>
                        <Button fullWidth onClick={handleConfirm} size="lg" className="shadow-lg shadow-blue-200">
                            Confirm Presence
                        </Button>
                    </div>
                )}

                {status === 'success' && (
                    <div className="animate-in fade-in duration-500">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-10 h-10">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Success!</h2>
                        <p className="text-slate-500">Your attendance has been recorded.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
