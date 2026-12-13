import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ClipboardCheck, Camera, Users, CheckCircle, XCircle, Download, Play, Square, RotateCcw, AlertCircle, User, GraduationCap, Sun, Moon } from 'lucide-react';
import type { TeacherSubject } from './types';

interface AttendancePageProps {
    teacherId: string;
    onBack: () => void;
    subjects?: TeacherSubject[];
    initialSubjectId?: string;
    dark?: boolean;
    onToggleDark?: () => void;
}

interface Student {
    id: string;
    name: string;
    rollNumber: string;
    email: string;
    status: 'present' | 'absent' | 'pending';
    confidence?: number;
    timestamp?: string;
}

interface RecognitionResult {
    student_id?: string;
    student_name?: string;
    name?: string;
    id?: string;
    confidence: number;
    timestamp: string;
    status: string;
    role?: string;
}

const AttendancePage: React.FC<AttendancePageProps> = ({
    teacherId,
    onBack,
    subjects = [],
    initialSubjectId,
    dark = true,
    onToggleDark,
}) => {
    const matchedInitial =
        subjects.find((s) => s.subject_id === initialSubjectId || s.subjects?.subject_code === initialSubjectId) ||
        subjects[0];

    const [attendanceMode, setAttendanceMode] = useState<'student' | 'self'>('student');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedSubject, setSelectedSubject] = useState(
        matchedInitial?.subject_id || initialSubjectId || 'CS101'
    );
    const [selectedSection, setSelectedSection] = useState(matchedInitial?.section || 'A');
    const [selectedSemester, setSelectedSemester] = useState(
        String(matchedInitial?.semester ?? matchedInitial?.subjects?.semester ?? '7')
    );
    const [liquid, setLiquid] = useState(false);

    useEffect(() => {
        const ua = (navigator as any).userAgentData;
        setLiquid(Boolean(ua && ua.brands.some((b: { brand: string }) => /Chromium/.test(b.brand))));
    }, []);

    useEffect(() => {
        if (!subjects.length) return;
        const target =
            subjects.find((s) => s.subject_id === initialSubjectId || s.subjects?.subject_code === initialSubjectId) ||
            subjects.find((s) => s.subject_id === selectedSubject) ||
            subjects[0];
        if (target) {
            setSelectedSubject(target.subject_id);
            if (target.section) setSelectedSection(target.section);
            const sem = target.semester ?? target.subjects?.semester;
            if (sem !== undefined && sem !== null) setSelectedSemester(String(sem));
        }
    }, [initialSubjectId, subjects]);
    const [students, setStudents] = useState<Student[]>([]);
    const [teacherAttendance, setTeacherAttendance] = useState<RecognitionResult | null>(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [recognitionResults, setRecognitionResults] = useState<RecognitionResult[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
    const [activeSession, setActiveSession] = useState<any>(null);
    const [isRecognizing, setIsRecognizing] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const recognitionIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const activeSessionRef = useRef<any>(null);

    useEffect(() => {
        activeSessionRef.current = activeSession;
    }, [activeSession]);

    const API_BASE = (import.meta.env.VITE_ATTENDANCE_API_URL || '').replace(/\/$/, '');
    const getApiHeaders = (): Record<string, string> =>
        API_BASE.includes('ngrok') ? { 'ngrok-skip-browser-warning': 'true' } : {};

    useEffect(() => {
        checkBackendConnection();
        return () => {
            stopCamera();
            if (recognitionIntervalRef.current) {
                clearInterval(recognitionIntervalRef.current);
            }
        };
    }, []);

    const checkBackendConnection = async () => {
        if (!API_BASE) {
            setBackendStatus('disconnected');
            return;
        }
        setBackendStatus('checking');
        try {
            const response = await fetch(`${API_BASE}/health`, {
                headers: getApiHeaders(),
            });
            if (response.ok) {
                setBackendStatus('connected');
            } else {
                setBackendStatus('disconnected');
            }
        } catch (error) {
            setBackendStatus('disconnected');
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                }
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setCameraActive(true);
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Unable to access camera. Please check permissions.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        if (recognitionIntervalRef.current) {
            clearInterval(recognitionIntervalRef.current);
            recognitionIntervalRef.current = null;
        }
        setCameraActive(false);
        setIsRecognizing(false);
    };

    const startStudentAttendanceSession = async () => {
        if (!API_BASE) {
            alert('Attendance API URL is not configured.');
            return;
        }
        if (!selectedSection.trim() || !selectedSemester.trim()) {
            alert('Section and semester are required.');
            return;
        }
        try {
            const form = new FormData();
            form.append('teacher_id', teacherId);
            form.append('subject_id', selectedSubject);
            form.append('section', selectedSection.trim());
            form.append('semester', selectedSemester.trim());
            form.append('class_name', `${selectedSection.trim()}-${selectedSemester.trim()}`);
            form.append('duration_minutes', '60');

            const response = await fetch(`${API_BASE}/attendance/start-session`, {
                method: 'POST',
                headers: getApiHeaders(),
                body: form
            });

            const result = await response.json().catch(() => ({}));

            if (response.ok) {
                activeSessionRef.current = result.session;
                setActiveSession(result.session);
                alert('Attendance session started!');
                startStudentRecognition();
            } else {
                alert(result.detail || 'Failed to start session');
            }
        } catch (err) {
            console.error('Start session error:', err);
            alert('Failed to start attendance session');
        }
    };

    const startStudentRecognition = async () => {
        try {
            if (!cameraActive) {
                await startCamera();
                await new Promise(resolve => setTimeout(resolve, 1500));
            }

            setIsRecognizing(true);

            if (recognitionIntervalRef.current) {
                clearInterval(recognitionIntervalRef.current);
            }

            recognitionIntervalRef.current = setInterval(async () => {
                const video = videoRef.current;
                const canvas = canvasRef.current;

                if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && activeSessionRef.current) {
                    try {
                        const captureCanvas = document.createElement('canvas');
                        captureCanvas.width = video.videoWidth;
                        captureCanvas.height = video.videoHeight;
                        const captureCtx = captureCanvas.getContext('2d');
                        if (captureCtx) {
                            captureCtx.drawImage(video, 0, 0);

                            captureCanvas.toBlob(async blob => {
                                if (blob) {
                                    const form = new FormData();
                                    form.append('image', blob, 'test.jpg');
                                    form.append('section', selectedSection);
                                    form.append('year', selectedSemester);

                                    try {
                                        const response = await fetch(`${API_BASE}/attendance/recognize-and-mark`, {
                                            method: 'POST',
                                            headers: getApiHeaders(),
                                            body: form
                                        });

                                        if (response.ok) {
                                            const result = await response.json();

                                            if (result.success) {
                                                const transformedResult: RecognitionResult = {
                                                    student_name: result.recognition.name,
                                                    student_id: result.recognition.id,
                                                    confidence: result.recognition.confidence,
                                                    status: result.status,
                                                    timestamp: new Date().toISOString()
                                                };

                                                setRecognitionResults(prev => [...prev, transformedResult]);

                                                setStudents(prev => {
                                                    const existingIndex = prev.findIndex(s => s.id === transformedResult.student_id);
                                                    const studentData: Student = {
                                                        id: transformedResult.student_id!,
                                                        name: transformedResult.student_name!,
                                                        rollNumber: transformedResult.student_id!,
                                                        email: `${transformedResult.student_name!.toLowerCase().replace(/\s+/g, '.')}@university.edu`,
                                                        status: 'present',
                                                        confidence: transformedResult.confidence,
                                                        timestamp: transformedResult.timestamp
                                                    };

                                                    if (existingIndex >= 0) {
                                                        const updated = [...prev];
                                                        updated[existingIndex] = studentData;
                                                        return updated;
                                                    } else {
                                                        return [...prev, studentData];
                                                    }
                                                });

                                                drawFaceBox(canvas.getContext('2d')!, video, transformedResult);
                                            }
                                        }
                                    } catch (err) {
                                        console.error('Recognition request error:', err);
                                    }
                                }
                            }, 'image/jpeg', 0.8);
                        }
                    } catch (err) {
                        console.error('Canvas error:', err);
                    }
                }
            }, 3000);
        } catch (error) {
            console.error('Recognition start error:', error);
            setIsRecognizing(false);
        }
    };

    const captureSelfAttendance = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        if (backendStatus !== 'connected') {
            alert('Backend service is not connected.');
            return;
        }

        setIsProcessing(true);

        try {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            const context = canvas.getContext('2d');

            if (!context) return;

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            canvas.toBlob(async blob => {
                if (blob) {
                    const form = new FormData();
                    form.append('image', blob, 'teacher.jpg');
                    form.append('section', '');
                    form.append('year', '');

                    try {
                        const response = await fetch(`${API_BASE}/test`, {
                            method: 'POST',
                            headers: getApiHeaders(),
                            body: form
                        });

                        if (response.ok) {
                            const result = await response.json();

                            if (result.name !== 'Unknown') {
                                const transformedResult: RecognitionResult = {
                                    name: result.name,
                                    id: result.id || 'N/A',
                                    role: result.role,
                                    confidence: result.confidence || 0,
                                    status: 'present',
                                    timestamp: new Date().toISOString()
                                };

                                setTeacherAttendance(transformedResult);
                                alert(`✅ Teacher ${result.name} marked present (${(result.confidence * 100).toFixed(1)}% confidence)`);

                                drawFaceBox(context, video, transformedResult);
                            } else {
                                alert('Face not recognized. Please try again.');
                            }
                        } else {
                            alert('Recognition failed');
                        }
                    } catch (error) {
                        console.error('Error during face recognition:', error);
                        alert('Error connecting to face recognition service.');
                    }
                }
            }, 'image/jpeg', 0.8);
        } catch (error) {
            console.error('Error during face recognition:', error);
            alert('Error during recognition process.');
        }

        setIsProcessing(false);
    };

    const drawFaceBox = (ctx: CanvasRenderingContext2D, video: HTMLVideoElement, result: RecognitionResult) => {
        if (!result) return;

        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        const boxWidth = video.videoWidth * 0.4;
        const boxHeight = video.videoHeight * 0.5;
        const boxX = (video.videoWidth - boxWidth) / 2;
        const boxY = (video.videoHeight - boxHeight) / 2 - video.videoHeight * 0.05;

        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 4;
        ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

        const labelHeight = 100;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
        ctx.fillRect(boxX, boxY - labelHeight, boxWidth, labelHeight);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'left';

        const textX = boxX + 10;
        const displayName = result.student_name || result.name || 'Unknown';
        const displayId = result.student_id || result.id || 'N/A';

        ctx.fillText(displayName, textX, boxY - labelHeight + 25);
        ctx.font = '16px Arial';
        ctx.fillText(displayId, textX, boxY - labelHeight + 50);
        ctx.fillText(`Confidence: ${(result.confidence * 100).toFixed(1)}%`, textX, boxY - labelHeight + 72);
        if (result.role) {
            ctx.fillText(`Role: ${result.role}`, textX, boxY - labelHeight + 94);
        } else {
            ctx.fillText(`Status: ${result.status}`, textX, boxY - labelHeight + 94);
        }
    };

    const resetAttendance = () => {
        setStudents([]);
        setRecognitionResults([]);
        setTeacherAttendance(null);
        stopCamera();
    };

    const exportAttendance = () => {
        if (attendanceMode === 'student' && students.length === 0) {
            alert('No attendance data to export');
            return;
        }

        if (attendanceMode === 'self' && !teacherAttendance) {
            alert('No attendance data to export');
            return;
        }

        if (attendanceMode === 'student') {
            const csvContent = [
                ['Date', 'Subject', 'Section', 'Semester', 'Student ID', 'Student Name', 'Status', 'Confidence', 'Timestamp'].join(','),
                ...students.map(student => [
                    selectedDate,
                    selectedSubject,
                    selectedSection,
                    selectedSemester,
                    student.rollNumber,
                    student.name,
                    student.status,
                    student.confidence ? (student.confidence * 100).toFixed(1) + '%' : '',
                    student.timestamp ? new Date(student.timestamp).toLocaleString() : ''
                ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `student_attendance_${selectedSubject}_${selectedSection}_${selectedDate}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            const csvContent = [
                ['Date', 'Teacher ID', 'Teacher Name', 'Role', 'Status', 'Confidence', 'Timestamp'].join(','),
                [
                    selectedDate,
                    teacherAttendance?.id || '',
                    teacherAttendance?.name || '',
                    teacherAttendance?.role || '',
                    teacherAttendance?.status || '',
                    teacherAttendance?.confidence ? (teacherAttendance.confidence * 100).toFixed(1) + '%' : '',
                    teacherAttendance?.timestamp ? new Date(teacherAttendance.timestamp).toLocaleString() : ''
                ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `teacher_attendance_${selectedDate}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    const presentCount = students.filter(s => s.status === 'present').length;
    const absentCount = students.filter(s => s.status === 'absent').length;
    const attendancePercentage = students.length > 0 ? ((presentCount / students.length) * 100).toFixed(1) : '0';

    const getBackendStatusColor = () => {
        switch (backendStatus) {
            case 'connected': return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
            case 'disconnected': return 'bg-red-500/15 text-red-500 border-red-500/30';
            default: return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
        }
    };

    const getBackendStatusText = () => {
        switch (backendStatus) {
            case 'connected': return 'Backend Connected';
            case 'disconnected': return 'Backend Disconnected';
            default: return 'Checking Connection...';
        }
    };

    const primaryBtn = dark ? 'bg-[#338ced] hover:bg-[#4a9bf2] text-white' : 'bg-slate-900 hover:bg-slate-800 text-white';

    return (
        <div className={`tp-root min-h-screen ${dark ? 'nc-dark' : 'tp-light'}${liquid ? ' tp-liquid' : ''}`}>
            <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
                <filter id="tp-liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves={2} seed={11} result="noise" />
                    <feGaussianBlur in="noise" stdDeviation={2.5} result="soft" />
                    <feDisplacementMap in="SourceGraphic" in2="soft" scale={44} xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </svg>
            {dark ? (
                <div className="tp-bg" aria-hidden="true" />
            ) : (
                <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
                    <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
                    <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
                    <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
                </div>
            )}

            <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-10">
                {/* Floating Glass Top Bar */}
                <header className="tp-glass sticky top-3 z-30 flex flex-wrap items-center justify-between gap-2 rounded-3xl sm:rounded-full px-3 py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button
                            type="button"
                            onClick={onBack}
                            className="tp-chip tp-hover grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)] shrink-0 transition active:scale-95"
                            aria-label="Back to dashboard"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[color:var(--tp-text)] truncate flex items-center gap-2">
                                <ClipboardCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span className="truncate">Face Recognition Attendance</span>
                            </h1>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBackendStatusColor()}`}>
                            {getBackendStatusText()}
                        </span>
                        {onToggleDark && (
                            <button
                                type="button"
                                onClick={onToggleDark}
                                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                                className="tp-glass grid h-9 w-9 place-items-center rounded-full text-[color:var(--tp-text)]"
                            >
                                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={resetAttendance}
                            className="tp-chip tp-hover px-3 h-9 rounded-full text-xs font-semibold text-[color:var(--tp-text)] transition flex items-center gap-1.5"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                        </button>
                        <button
                            type="button"
                            onClick={exportAttendance}
                            disabled={(attendanceMode === 'student' && students.length === 0) || (attendanceMode === 'self' && !teacherAttendance)}
                            className={`px-3.5 h-9 rounded-full text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed ${primaryBtn}`}
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export</span>
                        </button>
                    </div>
                </header>

                {/* Glass Stage */}
                <main className="tp-glass tp-stage mt-4 rounded-[2rem] p-3 sm:p-6 space-y-4">
                    {/* Backend Connection Warning */}
                    {backendStatus === 'disconnected' && (
                        <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start sm:items-center gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5 sm:mt-0" />
                                    <div>
                                        <h3 className="font-bold text-red-500 text-sm sm:text-base">Backend Service Disconnected</h3>
                                        <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm">Ensure your face-recognition backend is running to mark attendance.</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={checkBackendConnection}
                                    className="self-start sm:self-auto bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0"
                                >
                                    Retry
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Attendance Mode Selection */}
                    <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6">
                        <h3 className="text-base sm:text-lg font-bold text-[color:var(--tp-text)] mb-3">Select Attendance Mode</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setAttendanceMode('student');
                                    resetAttendance();
                                }}
                                className={`p-4 sm:p-5 rounded-2xl border transition-all text-left flex items-center gap-3.5 ${
                                    attendanceMode === 'student'
                                        ? 'border-[#338ced] bg-[#338ced]/15 ring-1 ring-[#338ced]/40'
                                        : 'tp-chip tp-hover border-transparent'
                                }`}
                            >
                                <span className={`grid h-11 w-11 place-items-center rounded-xl shrink-0 ${attendanceMode === 'student' ? 'bg-[#338ced] text-white' : 'tp-inset text-[color:var(--tp-text)]'}`}>
                                    <GraduationCap className="w-5 h-5" />
                                </span>
                                <div>
                                    <h4 className="text-sm sm:text-base font-bold text-[color:var(--tp-text)]">Student Attendance</h4>
                                    <p className="text-xs text-[color:var(--tp-muted)]">Mark attendance for multiple students</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setAttendanceMode('self');
                                    resetAttendance();
                                }}
                                className={`p-4 sm:p-5 rounded-2xl border transition-all text-left flex items-center gap-3.5 ${
                                    attendanceMode === 'self'
                                        ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500/40'
                                        : 'tp-chip tp-hover border-transparent'
                                }`}
                            >
                                <span className={`grid h-11 w-11 place-items-center rounded-xl shrink-0 ${attendanceMode === 'self' ? 'bg-emerald-500 text-white' : 'tp-inset text-[color:var(--tp-text)]'}`}>
                                    <User className="w-5 h-5" />
                                </span>
                                <div>
                                    <h4 className="text-sm sm:text-base font-bold text-[color:var(--tp-text)]">Self Attendance</h4>
                                    <p className="text-xs text-[color:var(--tp-muted)]">Mark your own attendance as teacher</p>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Controls */}
                    {attendanceMode === 'student' && (
                        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Date</label>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Subject</label>
                                    <select
                                        value={selectedSubject}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSelectedSubject(val);
                                            const picked = subjects.find((s) => s.subject_id === val);
                                            if (picked) {
                                                if (picked.section) setSelectedSection(picked.section);
                                                const sem = picked.subjects?.semester ?? picked.semester;
                                                if (sem !== undefined && sem !== null) setSelectedSemester(String(sem));
                                            }
                                        }}
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                                    >
                                        {subjects.length > 0 ? (
                                            subjects.map((s, idx) => (
                                                <option key={`${s.subject_id}-${s.section}-${idx}`} value={s.subject_id}>
                                                    {s.subjects?.subject_code ? `${s.subjects.subject_code} · ` : ''}
                                                    {s.subjects?.subject_name || s.subject_id}
                                                    {s.section ? ` (Sec ${s.section})` : ''}
                                                </option>
                                            ))
                                        ) : (
                                            <>
                                                <option value="CS101">Computer Science Fundamentals</option>
                                                <option value="CS201">Data Structures and Algorithms</option>
                                                <option value="CS301">Database Management Systems</option>
                                            </>
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Section</label>
                                    <input
                                        type="text"
                                        value={selectedSection}
                                        onChange={(e) => setSelectedSection(e.target.value.toUpperCase())}
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                                        placeholder="e.g., A"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Semester</label>
                                    <input
                                        type="text"
                                        value={selectedSemester}
                                        onChange={(e) => setSelectedSemester(e.target.value)}
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl text-sm focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                                        placeholder="e.g., 5"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {attendanceMode === 'self' && (
                        <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Date</label>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-text)] rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/40 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[color:var(--tp-muted)] mb-1.5">Teacher ID</label>
                                    <input
                                        type="text"
                                        value={teacherId}
                                        disabled
                                        className="w-full px-3 py-2 border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] text-[color:var(--tp-muted)] rounded-xl text-sm opacity-75"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Camera Section */}
                    <div className="tp-glass tp-card rounded-3xl p-4 sm:p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                            <div>
                                <h3 className="text-base sm:text-lg font-bold text-[color:var(--tp-text)] flex items-center gap-2">
                                    <Camera className="w-5 h-5 text-[#338ced]" />
                                    Face Recognition Camera
                                </h3>
                                <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm">
                                    {attendanceMode === 'student'
                                        ? 'Position students in front of the camera to mark attendance automatically'
                                        : 'Position yourself in front of the camera to mark your attendance'}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {!cameraActive ? (
                                    <button
                                        type="button"
                                        onClick={startCamera}
                                        className={`px-4 py-2 rounded-2xl text-sm font-semibold transition flex items-center gap-2 active:scale-95 ${primaryBtn}`}
                                    >
                                        <Play className="w-4 h-4" />
                                        Start Camera
                                    </button>
                                ) : (
                                    <>
                                        {attendanceMode === 'student' ? (
                                            !isRecognizing ? (
                                                <button
                                                    type="button"
                                                    onClick={startStudentAttendanceSession}
                                                    disabled={backendStatus !== 'connected'}
                                                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-colors flex items-center gap-2"
                                                >
                                                    <Camera className="w-4 h-4" />
                                                    Start Recognition
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsRecognizing(false);
                                                        if (recognitionIntervalRef.current) {
                                                            clearInterval(recognitionIntervalRef.current);
                                                        }
                                                    }}
                                                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-colors flex items-center gap-2"
                                                >
                                                    <Square className="w-4 h-4" />
                                                    Pause Recognition
                                                </button>
                                            )
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={captureSelfAttendance}
                                                disabled={isProcessing || backendStatus !== 'connected'}
                                                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-colors flex items-center gap-2"
                                            >
                                                <Camera className="w-4 h-4" />
                                                {isProcessing ? 'Processing...' : 'Capture & Mark'}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={stopCamera}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-colors flex items-center gap-2"
                                        >
                                            <Square className="w-4 h-4" />
                                            Stop Camera
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                            <div className="lg:col-span-2">
                                <div className="tp-inset rounded-2xl overflow-hidden relative aspect-video border border-[color:var(--tp-edge)]">
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="w-full h-full object-cover"
                                        style={{ display: cameraActive ? 'block' : 'none' }}
                                    />
                                    {!cameraActive && (
                                        <div className="w-full h-full flex items-center justify-center p-4">
                                            <div className="text-center">
                                                <Camera className="w-14 h-14 sm:w-20 sm:h-20 text-[color:var(--tp-muted)] mx-auto mb-3 opacity-60" />
                                                <p className="text-[color:var(--tp-text)] font-semibold text-base sm:text-lg mb-1">Camera Not Active</p>
                                                <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm mb-4">Click &quot;Start Camera&quot; to begin face recognition</p>
                                                <button
                                                    type="button"
                                                    onClick={startCamera}
                                                    className={`px-5 py-2 rounded-2xl text-sm font-semibold transition flex items-center gap-2 mx-auto active:scale-95 ${primaryBtn}`}
                                                >
                                                    <Play className="w-4 h-4" />
                                                    Start Camera
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                                    {/* Processing Overlay */}
                                    {isProcessing && (
                                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                                            <div className="tp-glass rounded-2xl px-6 py-4 flex items-center gap-3">
                                                <div className="animate-spin rounded-full h-7 w-7 border-2 border-[color:var(--tp-edge)] border-t-[#338ced]" />
                                                <span className="text-[color:var(--tp-text)] font-medium text-sm">Processing faces...</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Camera Controls Overlay */}
                                    {cameraActive && (
                                        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2">
                                            {attendanceMode === 'student' ? (
                                                <button
                                                    type="button"
                                                    disabled={isProcessing || !isRecognizing}
                                                    className="whitespace-nowrap bg-white/90 text-slate-900 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg disabled:opacity-75"
                                                >
                                                    <Camera className="w-4 h-4" />
                                                    {isRecognizing ? 'Recognizing...' : 'Waiting...'}
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={captureSelfAttendance}
                                                    disabled={isProcessing || backendStatus !== 'connected'}
                                                    className="whitespace-nowrap bg-white text-slate-900 hover:bg-white/90 disabled:opacity-60 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg"
                                                >
                                                    <Camera className="w-4 h-4" />
                                                    {isProcessing ? 'Processing...' : 'Capture'}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recognition Status Panel */}
                            <div className="space-y-4">
                                <div className="tp-chip rounded-2xl p-4">
                                    <h4 className="font-bold text-[color:var(--tp-text)] mb-3 flex items-center gap-2 text-sm">
                                        <CheckCircle className="w-4 h-4 text-[#338ced]" />
                                        Recognition Status
                                    </h4>
                                    <div className="space-y-2.5 text-xs sm:text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[color:var(--tp-muted)]">Backend Service:</span>
                                            <span className={`font-semibold px-2.5 py-0.5 rounded-full text-xs border ${getBackendStatusColor()}`}>
                                                {backendStatus === 'connected' ? 'Online' :
                                                    backendStatus === 'disconnected' ? 'Offline' : 'Checking'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[color:var(--tp-muted)]">Camera Status:</span>
                                            <span className={`font-semibold ${cameraActive ? 'text-emerald-500' : 'text-[color:var(--tp-muted)]'}`}>
                                                {cameraActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        {attendanceMode === 'student' && (
                                            <>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[color:var(--tp-muted)]">Students Recognized:</span>
                                                    <span className="font-bold text-[color:var(--tp-text)]">{students.length}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[color:var(--tp-muted)]">Recognition Rate:</span>
                                                    <span className="font-bold text-[color:var(--tp-text)]">{attendancePercentage}%</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {attendanceMode === 'student' && (
                                    <div className="tp-chip rounded-2xl p-4">
                                        <h4 className="font-bold text-[color:var(--tp-text)] mb-3 text-sm">Recent Recognitions</h4>
                                        <div className="space-y-2 max-h-40 overflow-y-auto">
                                            {recognitionResults.length === 0 ? (
                                                <p className="text-[color:var(--tp-muted)] text-xs text-center py-4">No recognitions yet</p>
                                            ) : (
                                                recognitionResults.slice(-5).reverse().map((result, index) => (
                                                    <div key={index} className="tp-inset flex items-center justify-between rounded-xl p-2.5 text-xs">
                                                        <div className="min-w-0">
                                                            <span className="font-semibold text-[color:var(--tp-text)] block truncate">{result.student_name}</span>
                                                            <p className="text-[color:var(--tp-muted)]">{result.student_id}</p>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <span className="text-emerald-500 font-semibold">{(result.confidence * 100).toFixed(1)}%</span>
                                                            <p className="text-[color:var(--tp-muted)]">
                                                                {new Date(result.timestamp).toLocaleTimeString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="tp-chip rounded-2xl p-4">
                                    <h4 className="font-bold text-[color:var(--tp-text)] mb-2 text-sm">Instructions</h4>
                                    <ul className="text-xs text-[color:var(--tp-muted)] space-y-1">
                                        {attendanceMode === 'student' ? (
                                            <>
                                                <li>• Ensure good lighting for better recognition</li>
                                                <li>• Students should look directly at camera</li>
                                                <li>• Click &quot;Start Recognition&quot; to begin</li>
                                                <li>• Recognition runs automatically every 3 seconds</li>
                                                <li>• Backend must be running</li>
                                            </>
                                        ) : (
                                            <>
                                                <li>• Ensure good lighting and clear face visibility</li>
                                                <li>• Look directly at the camera</li>
                                                <li>• Click &quot;Capture &amp; Mark&quot; to mark attendance</li>
                                                <li>• Backend must be running</li>
                                                <li>• One capture per session</li>
                                            </>
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Attendance Summary - Student Mode */}
                    {attendanceMode === 'student' && (
                        <>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                <div className="tp-glass tp-card rounded-3xl p-4 flex items-center gap-3">
                                    <div className="tp-chip w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-[#338ced]">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-[color:var(--tp-text)]">{students.length}</p>
                                        <p className="text-xs text-[color:var(--tp-muted)]">Recognized</p>
                                    </div>
                                </div>
                                <div className="tp-glass tp-card rounded-3xl p-4 flex items-center gap-3">
                                    <div className="tp-chip w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-emerald-500">
                                        <CheckCircle className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-[color:var(--tp-text)]">{presentCount}</p>
                                        <p className="text-xs text-[color:var(--tp-muted)]">Present</p>
                                    </div>
                                </div>
                                <div className="tp-glass tp-card rounded-3xl p-4 flex items-center gap-3">
                                    <div className="tp-chip w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-red-500">
                                        <XCircle className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-[color:var(--tp-text)]">{absentCount}</p>
                                        <p className="text-xs text-[color:var(--tp-muted)]">Absent</p>
                                    </div>
                                </div>
                                <div className="tp-glass tp-card rounded-3xl p-4 flex items-center gap-3">
                                    <div className="tp-chip w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-violet-400">
                                        <span className="text-sm font-bold">{attendancePercentage}%</span>
                                    </div>
                                    <div>
                                        <p className="text-xs text-[color:var(--tp-muted)]">Attendance Rate</p>
                                    </div>
                                </div>
                            </div>

                            {/* Recognized Students List */}
                            <div className="tp-glass tp-card rounded-3xl overflow-hidden">
                                <div className="border-b border-[color:var(--tp-edge)] p-4 sm:p-5">
                                    <h3 className="text-base sm:text-lg font-bold text-[color:var(--tp-text)]">Attendance Record</h3>
                                    <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm">
                                        Students recognized for {selectedSubject} · Section {selectedSection} on {new Date(selectedDate).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="p-4 sm:p-6">
                                    {students.length === 0 ? (
                                        <div className="text-center py-10">
                                            <Camera className="w-16 h-16 text-[color:var(--tp-muted)] mx-auto mb-3 opacity-60" />
                                            <h4 className="text-lg font-semibold text-[color:var(--tp-text)] mb-1">No Students Recognized Yet</h4>
                                            <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm mb-5">Start the camera and recognition to automatically mark attendance</p>
                                            {!cameraActive && backendStatus === 'connected' && (
                                                <button
                                                    type="button"
                                                    onClick={startCamera}
                                                    className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition flex items-center gap-2 mx-auto ${primaryBtn}`}
                                                >
                                                    <Camera className="w-4 h-4" />
                                                    Start Face Recognition
                                                </button>
                                            )}
                                            {backendStatus !== 'connected' && (
                                                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-3.5 max-w-md mx-auto">
                                                    <p className="text-red-500 text-xs sm:text-sm">Start your backend server to enable face recognition.</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {students.map((student) => (
                                                <div key={student.id} className="tp-chip flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-10 h-10 bg-emerald-500/15 rounded-full flex items-center justify-center shrink-0">
                                                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h4 className="font-semibold text-[color:var(--tp-text)] text-sm sm:text-base truncate">{student.name}</h4>
                                                            <p className="text-xs text-[color:var(--tp-muted)] break-all">{student.rollNumber} • {student.email}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between sm:justify-end gap-3">
                                                        {student.confidence && (
                                                            <div className="text-right">
                                                                <p className="text-xs font-semibold text-emerald-500">
                                                                    {(student.confidence * 100).toFixed(1)}% confidence
                                                                </p>
                                                                <p className="text-[11px] text-[color:var(--tp-muted)]">
                                                                    {student.timestamp && new Date(student.timestamp).toLocaleTimeString()}
                                                                </p>
                                                            </div>
                                                        )}
                                                        <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-500/15 text-emerald-500 border-emerald-500/30 flex items-center gap-1.5">
                                                            <CheckCircle className="w-3.5 h-3.5" />
                                                            Present
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}

                                            <div className="mt-6 flex justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (students.length > 0) {
                                                            alert(`Attendance saved successfully for ${students.length} students!`);
                                                        } else {
                                                            alert('No attendance data to save');
                                                        }
                                                    }}
                                                    disabled={students.length === 0}
                                                    className={`px-7 py-2.5 rounded-2xl text-sm font-semibold transition flex items-center gap-2 disabled:opacity-45 ${primaryBtn}`}
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                    Save Attendance Record
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Teacher Attendance - Self Mode */}
                    {attendanceMode === 'self' && (
                        <div className="tp-glass tp-card rounded-3xl overflow-hidden">
                            <div className="border-b border-[color:var(--tp-edge)] p-4 sm:p-5">
                                <h3 className="text-base sm:text-lg font-bold text-[color:var(--tp-text)]">Your Attendance Record</h3>
                                <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm">Self-marked attendance on {new Date(selectedDate).toLocaleDateString()}</p>
                            </div>

                            <div className="p-4 sm:p-6">
                                {!teacherAttendance ? (
                                    <div className="text-center py-10">
                                        <User className="w-16 h-16 text-[color:var(--tp-muted)] mx-auto mb-3 opacity-60" />
                                        <h4 className="text-lg font-semibold text-[color:var(--tp-text)] mb-1">No Attendance Marked Yet</h4>
                                        <p className="text-[color:var(--tp-muted)] text-xs sm:text-sm mb-5">Use the camera to capture your face and mark attendance</p>
                                        {!cameraActive && backendStatus === 'connected' && (
                                            <button
                                                type="button"
                                                onClick={startCamera}
                                                className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition flex items-center gap-2 mx-auto ${primaryBtn}`}
                                            >
                                                <Camera className="w-4 h-4" />
                                                Start Camera
                                            </button>
                                        )}
                                        {backendStatus !== 'connected' && (
                                            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-3.5 max-w-md mx-auto">
                                                <p className="text-red-500 text-xs sm:text-sm">Start your backend server to enable face recognition.</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-5">
                                        <div className="tp-chip flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-emerald-500/30">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="w-12 h-12 bg-emerald-500/15 rounded-2xl flex items-center justify-center shrink-0">
                                                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-[color:var(--tp-text)] text-base truncate">{teacherAttendance.name}</h4>
                                                    <p className="text-xs text-[color:var(--tp-muted)]">ID: {teacherAttendance.id}</p>
                                                    {teacherAttendance.role && (
                                                        <p className="text-xs text-[color:var(--tp-muted)]">Role: {teacherAttendance.role}</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="sm:text-right flex sm:block items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-bold text-emerald-500">
                                                        {(teacherAttendance.confidence * 100).toFixed(1)}% confidence
                                                    </p>
                                                    <p className="text-xs text-[color:var(--tp-muted)]">
                                                        {new Date(teacherAttendance.timestamp).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                                <span className="sm:mt-2 px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-500/15 text-emerald-500 border-emerald-500/30 flex items-center gap-1.5 sm:ml-auto w-fit">
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                    Present
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex justify-center">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    alert(`Attendance marked successfully for ${teacherAttendance.name}!`);
                                                }}
                                                className={`px-7 py-2.5 rounded-2xl text-sm font-semibold transition flex items-center gap-2 ${primaryBtn}`}
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Save Attendance
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AttendancePage;
