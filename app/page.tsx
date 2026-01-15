'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

type Role = 'professor' | 'student';

export default function Home() {
    const router = useRouter();
    const { login } = useAppContext();
    const { success, error, info } = useToast();

    const [role, setRole] = useState<Role>('student');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [rollNumber, setRollNumber] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

    const [generatedOtp, setGeneratedOtp] = useState('');

    const handleSendOtp = async () => {
        if (!email) {
            error('Please enter email first');
            return;
        }
        setLoading(true);
        try {
            const response = await fetch('/api/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();

            if (data.success) {
                setOtpSent(true);
                setGeneratedOtp(data.otp);
                success('OTP Sent to your email!');
            } else {
                error(data.error || 'Failed to send OTP');
            }
        } catch (err) {
            error('Something went wrong. Check console.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSignIn = () => {
        if (!name || !email || !otp) {
            error('Please fill all fields');
            return;
        }
        if (otp !== generatedOtp) {
            error('Invalid OTP. Please check your email.');
            return;
        }
        if (role === 'student' && !rollNumber) {
            error('Please enter roll number');
            return;
        }

        if (role === 'student') {
            setIsLocationModalOpen(true);
        } else {
            proceedLogin();
        }
    };

    const proceedLogin = () => {
        setLoading(true);
        setTimeout(() => {
            login(email, role, name, rollNumber);
            success(`Welcome, ${name}!`);
            // Router push happens in login
        }, 800);
    };

    return (
        <main className="flex flex-col h-full relative overflow-y-auto no-scrollbar">
            {/* Top Decoration */}
            <div className={`h-56 w-full ${role === 'professor' ? 'bg-professor' : 'bg-student'} rounded-b-[3rem] shadow-xl flex flex-col items-center justify-center text-white transition-colors duration-500 relative overflow-hidden`}>
                {/* Abstract shapes */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-2xl"></div>
                    <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                    <div className="h-20 w-20 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md mb-4 rotate-3 border border-white/30 shadow-2xl">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight">SmartAttend</h1>
                    <p className="opacity-90 text-sm mt-2 font-medium tracking-wide">Automated Attendance System</p>
                </div>
            </div>

            <div className="flex-1 px-8 py-10 flex flex-col gap-8 -mt-8 relative z-20">

                {/* Role Selector Card */}
                <div className="bg-white p-2 rounded-2xl shadow-lg border border-slate-100 flex">
                    <button
                        onClick={() => setRole('student')}
                        className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${role === 'student' ? 'bg-student/10 text-student shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Student
                    </button>
                    <button
                        onClick={() => setRole('professor')}
                        className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${role === 'professor' ? 'bg-professor/10 text-professor shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Professor
                    </button>
                </div>

                {/* Form */}
                <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-500">
                    <Input
                        label="Full Name"
                        placeholder="e.g. Alexis Carter"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <Input
                        label="Email Address"
                        placeholder="alexis@university.edu"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    {otpSent && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                            <Input
                                label="One-Time Password"
                                placeholder="123456"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                autoFocus
                            />
                        </div>
                    )}

                    {role === 'student' && (
                        <Input
                            label="Roll Number"
                            placeholder="CS-2023-000"
                            value={rollNumber}
                            onChange={(e) => setRollNumber(e.target.value)}
                        />
                    )}
                </div>

                <div className="flex items-center gap-2 mt-2">
                    <input type="checkbox" id="keep-signed-in" className="rounded-md border-slate-300 text-primary focus:ring-primary" />
                    <label htmlFor="keep-signed-in" className="text-sm text-slate-500 font-medium">Keep me signed in</label>
                </div>

                <div className="mt-auto space-y-6">
                    <Button
                        fullWidth
                        onClick={otpSent ? handleSignIn : handleSendOtp}
                        loading={loading}
                        variant={role === 'professor' ? 'professor' : 'student'}
                        size="lg"
                        className="shadow-xl shadow-current/20 h-14 text-lg"
                    >
                        {otpSent ? 'Sign In' : 'Send OTP'}
                    </Button>

                    {otpSent && (
                        <div className="text-center animate-in fade-in duration-500">
                            <p className="text-sm text-slate-500 font-medium">
                                Didn't receive the OTP?{' '}
                                <button
                                    onClick={handleSendOtp}
                                    className={`font-bold hover:underline ${role === 'professor' ? 'text-professor' : 'text-student'}`}
                                    disabled={loading}
                                >
                                    Resend OTP
                                </button>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Location Permission Modal */}
            <Modal isOpen={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} title="Location Required">
                <div className="pt-2">
                    <div className="bg-blue-50 p-4 rounded-2xl mb-6 flex gap-4 items-start">
                        <div className="bg-blue-100 p-2 rounded-full text-blue-600 shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                            </svg>
                        </div>
                        <p className="text-sm text-blue-900 leading-relaxed font-medium">
                            SmartAttend requires access to your GPS location to verify your presence in class. This data is only used during attendance marking.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <Button
                            fullWidth
                            variant="student"
                            onClick={proceedLogin}
                            loading={loading}
                            className="h-12 shadow-lg shadow-student/20"
                        >
                            Allow & Continue
                        </Button>
                        <Button
                            fullWidth
                            variant="ghost"
                            onClick={() => setIsLocationModalOpen(false)}
                            className="h-12 text-slate-500 hover:text-slate-800"
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>
        </main>
    );
}
