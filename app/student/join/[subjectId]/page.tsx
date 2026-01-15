'use client';

import React, { use, useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';

export default function JoinSubjectPage({ params }: { params: Promise<{ subjectId: string }> }) {
    const resolvedParams = use(params);
    const { subjectId } = resolvedParams;
    const { user, joinSubject } = useAppContext();
    const router = useRouter();
    const { success, error } = useToast();
    const [status, setStatus] = useState<'joining' | 'success' | 'failed'>('joining');

    useEffect(() => {
        // 1. Check if registered
        if (!user) {
            error("Please Login first");
            router.push('/');
            return;
        }
        if (user.role !== 'student') {
            error("Only students can join subjects");
            router.push('/professor/dashboard');
            return;
        }

        // 2. Attempt Join
        const result = joinSubject(subjectId);

        if (result) {
            setStatus('success');
            success("Joined Subject Successfully!");
            setTimeout(() => {
                router.push('/student/dashboard');
            }, 1500);
        } else {
            setStatus('failed');
            error("Failed to join. Invalid Link or Subject.");
            setTimeout(() => {
                router.push('/student/dashboard');
            }, 2000);
        }
    }, [user, subjectId]);

    return (
        <div className="min-h-[100dvh] bg-student-bg flex items-center justify-center p-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm text-center">
                {status === 'joining' && (
                    <>
                        <div className="w-16 h-16 border-4 border-student border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <h2 className="text-xl font-bold text-slate-800">Joining Subject...</h2>
                        <p className="text-slate-500 text-sm mt-2">Please wait while we verify the link.</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl animate-in zoom-in duration-300">
                            🎉
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Success!</h2>
                        <p className="text-slate-500 text-sm mt-2">You have been enrolled in the subject.</p>
                    </>
                )}
                {status === 'failed' && (
                    <>
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
                            ❌
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Failed</h2>
                        <p className="text-slate-500 text-sm mt-2">Could not join subject.</p>
                    </>
                )}
            </div>
        </div>
    );
}
