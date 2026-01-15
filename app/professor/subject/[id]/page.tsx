'use client';

import React, { useState, use, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';
import { useToast } from '@/context/ToastContext';
import { motion } from 'framer-motion';
import LocationPicker from '@/components/ui/LocationPicker';

// Mock Student Data generator (since we don't have a real DB of students yet)
const generateMockStudents = () => {
    return Array.from({ length: 20 }, (_, i) => ({
        roll: `CS2023${String(i + 1).padStart(3, '0')}`,
        name: `Student ${i + 1}`,
        attendance: Math.floor(Math.random() * 40) + 60 // 60-100%
    }));
};

export default function SubjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const { id } = resolvedParams;
    const { user, subjects, classes, addClassSession, cancelClass, deleteSubject, updateSubject } = useAppContext();
    const router = useRouter();
    const { success, error, info } = useToast();

    const [activeTab, setActiveTab] = useState<'overview' | 'attendance'>('overview');

    // Modals
    const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

    // Search
    const [searchQuery, setSearchQuery] = useState('');
    const [students, setStudents] = useState(generateMockStudents());

    // Add Class Form State
    const [newClassDay, setNewClassDay] = useState('Monday');
    const [newClassTimeStart, setNewClassTimeStart] = useState('');
    const [newClassTimeEnd, setNewClassTimeEnd] = useState('');
    const [newClassLocation, setNewClassLocation] = useState('');
    const [newClassCoords, setNewClassCoords] = useState<{ lat: number; lng: number } | undefined>(undefined);

    // Edit Subject Form State
    const [editName, setEditName] = useState('');
    const [editSemester, setEditSemester] = useState('');

    const subject = subjects.find(s => s.id === id);
    const subjectClasses = classes.filter(c => c.subjectId === id);
    const upcomingClasses = subjectClasses.filter(c => c.status === 'scheduled');

    useEffect(() => {
        if (subject) {
            setEditName(subject.name);
            setEditSemester(subject.semester);
        }
    }, [subject]);

    if (!subject) return <div className="p-6">Subject not found</div>;

    const handleAddClass = () => {
        if (!newClassDay || !newClassTimeStart || !newClassTimeEnd || !newClassLocation) {
            error("Please fill all fields");
            return;
        }
        addClassSession(subject.id, newClassDay, newClassTimeStart, newClassTimeEnd, newClassLocation, newClassCoords);
        setIsAddClassModalOpen(false);
        success("Class scheduled successfully");
    };

    const handleCancelClass = () => {
        if (selectedClassId) {
            cancelClass(selectedClassId);
            setIsCancelModalOpen(false);
            setSelectedClassId(null);
            info("Class cancelled");
        }
    };

    const handleDeleteSubject = () => {
        deleteSubject(subject.id);
        success("Subject deleted");
        router.push('/professor/dashboard');
    };

    const handleUpdateSubject = () => {
        if (!editName || !editSemester) {
            error("Fields cannot be empty");
            return;
        }
        updateSubject(subject.id, { name: editName, semester: editSemester });
        setIsEditModalOpen(false);
        success("Subject updated");
    };

    const copyCode = () => {
        navigator.clipboard.writeText(subject.id);
        success("Class Code Copied!");
    };

    const filteredStudents = students.filter(s =>
        s.roll.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-full bg-slate-50 flex flex-col">
            {/* Header */}
            <div className="bg-white p-6 pb-2 rounded-b-[2.5rem] shadow-sm z-10 sticky top-0 transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600 transition-colors p-2 -ml-2 rounded-full hover:bg-slate-50">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                            </svg>
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 leading-tight">{subject.name}</h1>
                            <p className="text-sm text-slate-500 font-medium">{subject.semester}</p>
                        </div>
                    </div>

                    {/* Edit/Delete Actions */}
                    <div className="flex items-center gap-1">
                        <button onClick={() => setIsEditModalOpen(true)} className="p-2 text-slate-400 hover:text-professor hover:bg-professor-bg rounded-xl transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.918 6.92a4 4 0 01-1.342.886l-3.154 1.262a.5.5 0 01-.653-.653z" />
                            </svg>
                        </button>
                        <button onClick={() => setIsDeleteModalOpen(true)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 001.5.06l.3-7.5z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-8 relative px-2">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`pb-4 text-sm font-bold transition-colors relative z-10 ${activeTab === 'overview' ? 'text-professor' : 'text-slate-400'}`}
                    >
                        Overview
                        {activeTab === 'overview' && (
                            <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-1 bg-professor rounded-t-full" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('attendance')}
                        className={`pb-4 text-sm font-bold transition-colors relative z-10 ${activeTab === 'attendance' ? 'text-professor' : 'text-slate-400'}`}
                    >
                        Attendance Record
                        {activeTab === 'attendance' && (
                            <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-1 bg-professor rounded-t-full" />
                        )}
                    </button>
                </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto no-scrollbar">
                {activeTab === 'overview' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Join Link */}
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group cursor-pointer hover:border-professor/30 transition-colors"
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/student/join/${subject.id}`);
                                success("Course Link Copied!");
                            }}
                        >
                            <div>
                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">Course Link</p>
                                <p className="text-xl font-mono font-bold text-slate-800 tracking-wider truncate max-w-[200px]">{window.location.host}/.../{subject.id.substring(0, 6)}</p>
                            </div>
                            <button className="text-professor bg-professor-bg p-3 rounded-xl hover:bg-professor hover:text-white transition-all duration-300 shadow-sm">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                                </svg>
                            </button>
                        </div>

                        {/* Actions */}
                        <div>
                            <Button variant="professor" className="w-full h-auto py-4 flex flex-col gap-2 items-center rounded-2xl shadow-lg shadow-professor/10 hover:shadow-professor/20" onClick={() => setIsAddClassModalOpen(true)}>
                                <span className="text-2xl">+</span>
                                <span className="text-xs font-bold">Add Extra Class</span>
                            </Button>
                        </div>

                        {/* Upcoming Classes */}
                        <div>
                            <h3 className="font-bold text-slate-800 mb-4 text-lg">Upcoming Schedules</h3>
                            <div className="space-y-4">
                                {upcomingClasses.length === 0 ? (
                                    <div className="text-center py-10 bg-white rounded-2xl border border-slate-100 border-dashed">
                                        <p className="text-sm text-slate-400 font-medium">No upcoming classes scheduled.</p>
                                    </div>
                                ) : (
                                    upcomingClasses.map((cls, idx) => {
                                        const dateObj = new Date(cls.date);
                                        const dayCode = String(dateObj.getDate()).padStart(2, '0');
                                        const monthCode = dateObj.toLocaleString('default', { month: 'short' });

                                        return (
                                            <Card key={cls.id} className="border-none shadow-sm ring-1 ring-slate-900/5 hover:shadow-md transition-shadow">
                                                <CardContent className="p-0 flex relative overflow-hidden group">
                                                    {/* Colored Left Strip */}
                                                    <div className="w-1.5 self-stretch bg-professor" />

                                                    <div className="flex-1 p-4 flex items-center gap-5">
                                                        {/* Date Section */}
                                                        <div className="flex flex-col items-center justify-center min-w-[3.5rem] pr-5 border-r border-slate-100 border-dashed">
                                                            <span className="text-3xl font-black text-slate-800 leading-none tracking-tighter">{dayCode}</span>
                                                            <span className="text-xs font-bold text-professor uppercase tracking-widest mt-1">{monthCode}</span>
                                                        </div>

                                                        {/* Details Section */}
                                                        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-slate-700 text-base">{cls.day}</span>
                                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                                                                    {cls.startTime} - {cls.endTime}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 opacity-60">
                                                                    <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.625a19.055 19.055 0 002.273 1.765c.311.193.571.337.757.433.092.047.169.085.228.114.03.015.052.026.067.033l.011.006.002.001zM10 12a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                                                </svg>
                                                                {cls.location}
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    navigator.clipboard.writeText(`${window.location.origin}/student/attendance/${cls.id}`);
                                                                    success("Link Copied!");
                                                                }}
                                                                className="flex items-center gap-1.5 text-[10px] font-bold text-professor bg-professor-bg px-2 py-1 rounded-md w-fit hover:bg-professor hover:text-white transition-all mt-1"
                                                            >
                                                                <span>🔗 Copy Link</span>
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Cancel Button - Only visible on hover or cleaner placement */}
                                                    <button
                                                        onClick={() => { setSelectedClassId(cls.id); setIsCancelModalOpen(true); }}
                                                        className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                                        title="Cancel Class"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                </CardContent>
                                            </Card>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'attendance' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
                        {/* Search Bar */}
                        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
                            <div className="pl-2 text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Search by Roll Number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400 h-10"
                            />
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
                            <div className="p-4 flex justify-between items-center border-b border-slate-100 bg-slate-50/50">
                                <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Attendance Sheet</h3>
                                <Button size="sm" variant="outline" className="h-8 text-xs bg-white" onClick={() => success("Downloaded CSV!")}>
                                    Export .CSV
                                </Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left whitespace-nowrap">
                                    <thead className="bg-slate-50/50 text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4 font-semibold text-xs uppercase tracking-wider sticky left-0 bg-slate-50 border-r border-slate-100 z-10 w-24">Roll No</th>
                                            <th className="px-5 py-4 font-semibold text-xs uppercase tracking-wider border-r border-slate-100 w-48">Name</th>
                                            <th className="px-5 py-4 font-semibold text-xs uppercase tracking-wider border-r border-slate-100 text-center w-24">Avg %</th>
                                            <th className="px-4 py-3 font-medium text-center text-xs text-slate-400 underline decoration-slate-300 decoration-dashed underline-offset-4">Today</th>
                                            <th className="px-4 py-3 font-medium text-center text-xs text-slate-400">10/27</th>
                                            <th className="px-4 py-3 font-medium text-center text-xs text-slate-400">10/26</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredStudents.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-400 font-medium">No students found</td>
                                            </tr>
                                        ) : (
                                            filteredStudents.map((student) => {
                                                const avgColor = student.attendance >= 75 ? 'text-green-600' : (student.attendance >= 60 ? 'text-amber-500' : 'text-red-500');
                                                return (
                                                    <tr key={student.roll} className="hover:bg-slate-50/80 transition-colors">
                                                        <td className="px-5 py-4 font-bold text-slate-700 sticky left-0 bg-white border-r border-slate-100">{student.roll}</td>
                                                        <td className="px-5 py-4 font-medium text-slate-600 border-r border-slate-100 truncate max-w-[150px]" title={student.name}>{student.name}</td>
                                                        <td className={`px-5 py-4 font-bold border-r border-slate-100 text-center ${avgColor}`}>{student.attendance}%</td>

                                                        {/* Mock attendance status for last few classes */}
                                                        <td className="px-4 py-3 text-center">
                                                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 cursor-pointer hover:bg-slate-200 transition-colors">
                                                                <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-600 text-[10px]">✔</span>
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-500 text-[10px]">✖</span>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Add Class Modal */}
            <Modal isOpen={isAddClassModalOpen} onClose={() => setIsAddClassModalOpen(false)} title="Add Extra Class">
                <div className="space-y-5 pt-4">
                    <Input label="Day" placeholder="e.g. Wednesday" value={newClassDay} onChange={(e) => setNewClassDay(e.target.value)} />
                    {/* Map Picker */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Class Location</label>
                        <LocationPicker
                            onLocationSelect={(loc) => {
                                setNewClassLocation(loc.name);
                                setNewClassCoords({ lat: loc.lat, lng: loc.lng });
                            }}
                        />
                        <Input
                            placeholder="Selected location will appear here"
                            value={newClassLocation}
                            readOnly
                            className="bg-slate-50 text-slate-500 mt-2"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Start Time" type="time" value={newClassTimeStart} onChange={(e) => setNewClassTimeStart(e.target.value)} />
                        <Input label="End Time" type="time" value={newClassTimeEnd} onChange={(e) => setNewClassTimeEnd(e.target.value)} />
                    </div>
                    <div className="flex gap-3 mt-8">
                        <Button variant="secondary" fullWidth onClick={() => setIsAddClassModalOpen(false)} className="h-12">Cancel</Button>
                        <Button variant="professor" fullWidth onClick={handleAddClass} className="h-12 shadow-lg shadow-professor/20">Add Class</Button>
                    </div>
                </div>
            </Modal>

            {/* Edit Subject Modal */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Subject Details">
                <div className="space-y-5 pt-4">
                    <Input label="Subject Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-slate-700">Semester</label>
                        <div className="relative">
                            <select
                                value={editSemester}
                                onChange={(e) => setEditSemester(e.target.value)}
                                className="flex h-12 w-full appearance-none rounded-xl border border-input bg-white px-4 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:border-slate-300"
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
                    <div className="flex gap-3 mt-8">
                        <Button variant="secondary" fullWidth onClick={() => setIsEditModalOpen(false)} className="h-12">Cancel</Button>
                        <Button variant="professor" fullWidth onClick={handleUpdateSubject} className="h-12 shadow-lg shadow-professor/20">Save Changes</Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Subject Modal */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Subject?">
                <div className="pt-2">
                    <div className="bg-red-50 p-4 rounded-2xl mb-6 flex gap-4 items-start">
                        <div className="bg-red-100 p-2 rounded-full text-red-600 shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                            </svg>
                        </div>
                        <p className="text-sm text-red-900 leading-relaxed font-medium">
                            This will permanently delete <strong>{subject.name}</strong> and all associated attendance records. This action cannot be undone.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="secondary" fullWidth onClick={() => setIsDeleteModalOpen(false)} className="h-12">Cancel</Button>
                        <Button variant="danger" fullWidth onClick={handleDeleteSubject} className="h-12 shadow-lg shadow-red-500/20">Yes, Delete</Button>
                    </div>
                </div>
            </Modal>

            {/* Cancel Class Modal */}
            <Modal isOpen={isCancelModalOpen} onClose={() => setIsCancelModalOpen(false)} title="Cancel Class?">
                <div className="pt-2">
                    <p className="text-slate-600 mb-8 leading-relaxed">
                        Are you sure you want to cancel the upcoming class? This action cannot be undone and will notify all students.
                    </p>
                    <div className="flex gap-3">
                        <Button variant="secondary" fullWidth onClick={() => setIsCancelModalOpen(false)} className="h-12">No, Go Back</Button>
                        <Button variant="danger" fullWidth onClick={handleCancelClass} className="h-12 shadow-lg shadow-red-500/20">Yes, Cancel</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
