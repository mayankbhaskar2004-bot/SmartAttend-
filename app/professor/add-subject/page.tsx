'use client';

import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';

interface Schedule {
    day: string;
    startTime: string;
    endTime: string;
    location: string;
}

export default function AddSubjectPage() {
    const { addSubject, addClassSession } = useAppContext();
    const { success, error } = useToast();
    const router = useRouter();

    const [name, setName] = useState('');
    const [semester, setSemester] = useState('Autumn');
    const [credits, setCredits] = useState<number | ''>('');
    const [schedules, setSchedules] = useState<Schedule[]>([]);

    // Update schedules when credits change
    useEffect(() => {
        const numCredits = Number(credits);
        if (!numCredits || numCredits < 0) {
            setSchedules([]);
            return;
        }

        // If we need more rows
        if (numCredits > schedules.length) {
            const newRows = Array(numCredits - schedules.length).fill({
                day: 'Monday',
                startTime: '',
                endTime: '',
                location: ''
            });
            setSchedules(prev => [...prev, ...newRows]);
        }
        // If we need fewer rows
        else if (numCredits < schedules.length) {
            setSchedules(prev => prev.slice(0, numCredits));
        }
    }, [credits]);

    const handleScheduleChange = (index: number, field: keyof Schedule, value: string) => {
        setSchedules(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleOpenMap = (e: React.MouseEvent) => {
        e.preventDefault();
        // Open Google Maps centered on Nalanda IIT KGP or search query
        window.open('https://www.google.com/maps/search/?api=1&query=Nalanda+Complex+IIT+Kharagpur', '_blank');
    };

    const handleAddSubject = () => {
        if (!name || !semester || !credits) {
            error("Please fill basic details");
            return;
        }

        // Validate schedules
        if (schedules.some(s => !s.startTime || !s.location)) {
            error("Please fill all class details");
            return;
        }

        const subjectId = addSubject(name, `${semester} Semester`, Number(credits), schedules);

        success("Subject created successfully!");
        router.push('/professor/dashboard');
    };

    const calculateEndTime = (start: string) => {
        if (!start) return '';
        const [h, m] = start.split(':').map(Number);
        const endH = (h + 1) % 24;
        return `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    return (
        <div className="min-h-full bg-white flex flex-col p-8 pb-32">
            <div className="flex items-center gap-4 mb-10">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Add New Subject</h1>
            </div>

            <div className="space-y-8 flex-1 animate-in slide-in-from-bottom-8 duration-500">
                <div className="space-y-6">
                    <Input
                        label="Subject Name"
                        placeholder="e.g. Advanced Calculus"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="text-lg font-semibold"
                    />

                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-1.5 w-full">
                            <label className="text-sm font-medium text-slate-700">Semester</label>
                            <div className="relative">
                                <select
                                    value={semester}
                                    onChange={(e) => setSemester(e.target.value)}
                                    className="flex h-12 w-full appearance-none rounded-xl border border-input bg-white px-4 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 hover:border-slate-300"
                                >
                                    <option value="Autumn">Autumn</option>
                                    <option value="Spring">Spring</option>
                                </select>
                                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <Input
                            label="Credits"
                            type="number"
                            placeholder="e.g. 3"
                            value={credits}
                            onChange={(e) => setCredits(Number(e.target.value))}
                            min={1}
                            max={10}
                        />
                    </div>
                </div>

                {/* Dynamic Schedule Inputs */}
                {schedules.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="font-bold text-slate-800 text-lg">Class Schedule</h3>
                        <p className="text-sm text-slate-500 -mt-2 mb-4">Set time and location for each credit hour.</p>

                        {schedules.map((schedule, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4 animate-in fade-in slide-in-from-right-4 duration-300" style={{ animationDelay: `${idx * 100}ms` }}>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="w-6 h-6 rounded-full bg-professor text-white flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                                    <span className="text-sm font-bold text-slate-700">Session {idx + 1}</span>
                                </div>

                                <div className="grid grid-cols-12 gap-3">
                                    <div className="col-span-12 sm:col-span-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Day</label>
                                        <div className="relative">
                                            <select
                                                value={schedule.day}
                                                onChange={(e) => handleScheduleChange(idx, 'day', e.target.value)}
                                                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-900 focus:ring-2 focus:ring-professor/20 outline-none hover:border-slate-300 transition-colors"
                                            >
                                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
                                                    <option key={day} value={day}>{day}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="col-span-6 sm:col-span-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Start Time</label>
                                        <div className="relative">
                                            <input
                                                type="time"
                                                value={schedule.startTime}
                                                onChange={(e) => handleScheduleChange(idx, 'startTime', e.target.value)}
                                                className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-2 pr-8 text-sm text-slate-900 focus:ring-2 focus:ring-professor/20 outline-none hover:border-slate-300 transition-colors"
                                            />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75l4 4a.75.75 0 101.06-1.06l-3.25-3.25V5z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-span-6 sm:col-span-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Location</label>
                                        <div className="relative group">
                                            <input
                                                type="text"
                                                placeholder="Location..."
                                                value={schedule.location}
                                                onChange={(e) => handleScheduleChange(idx, 'location', e.target.value)}
                                                className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-2 pr-9 text-sm text-slate-900 focus:ring-2 focus:ring-professor/20 outline-none placeholder:text-slate-300 hover:border-slate-300 transition-colors"
                                            />
                                            <button
                                                onClick={handleOpenMap}
                                                title="Open Maps (Nalanda IIT KGP)"
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-professor hover:scale-110 transition-all p-1"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                    <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.625a19.055 19.055 0 002.273 1.765c.311.193.571.337.757.433.092.047.169.085.228.114.03.015.052.026.067.033l.011.006.002.001zM10 12a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

            <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-xl border-t border-slate-100 flex gap-4 max-w-md mx-auto z-20">
                <Button variant="secondary" onClick={() => router.back()} className="flex-1 h-12 font-bold">
                    Discard
                </Button>
                <Button variant="professor" onClick={handleAddSubject} className="flex-1 h-12 font-bold shadow-xl shadow-professor/20">
                    Create Subject
                </Button>
            </div>
        </div>
    );
}
