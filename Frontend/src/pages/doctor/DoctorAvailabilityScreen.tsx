import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock3, Edit3, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { doctorApi } from '../../api';
import type { Doctor } from '../../types';

type DaySchedule = {
    dayName: string;
    enabled: boolean;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
};

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const createDefaultDays = (): DaySchedule[] =>
    weekDays.map((dayName) => ({
        dayName,
        enabled: dayName === 'Monday' || dayName === 'Wednesday' || dayName === 'Friday',
        startTime: '09:00',
        endTime: '17:00',
        slotDurationMinutes: 30,
    }));

function formatRange(startTime: string, endTime: string) {
    return `${startTime} - ${endTime}`;
}

export function DoctorAvailabilityScreen() {
    const { doctorId } = useParams<{ doctorId: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    void location.state;
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [days, setDays] = useState<DaySchedule[]>(() => createDefaultDays());
    const [editingDay, setEditingDay] = useState<string | null>(null);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(doctorId);

    const enabledCount = useMemo(() => days.filter((day) => day.enabled).length, [days]);

    useEffect(() => {
        let isMounted = true;
        doctorApi.getAllItems()
            .then((list) => {
                if (isMounted) {
                    setDoctors(list);
                    if (!selectedDoctorId && doctorId) {
                        setSelectedDoctorId(doctorId);
                    }
                }
            })
            .catch(() => {
                if (isMounted) {
                    setDoctors([]);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [doctorId, selectedDoctorId]);

    useEffect(() => {
        if (doctorId) {
            setSelectedDoctorId(doctorId);
        }
    }, [doctorId]);

    const toggleDay = (dayName: string) => {
        setDays((current) =>
            current.map((day) => (day.dayName === dayName ? { ...day, enabled: !day.enabled } : day)),
        );
    };

    const updateDay = (dayName: string, patch: Partial<DaySchedule>) => {
        setDays((current) => current.map((day) => (day.dayName === dayName ? { ...day, ...patch } : day)));
    };

    const handleSubmit = async () => {
        if (!doctorId) {
            toast.error('Doctor ID is missing.');
            return;
        }

        const payload = {
            startDate,
            daysConfiguration: days
                .filter((day) => day.enabled)
                .map((day) => ({
                    dayOfWeek: day.dayName,
                    startTime: `${day.startTime}:00`,
                    endTime: `${day.endTime}:00`,
                    slotDurationMinutes: day.slotDurationMinutes,
                })),
        };

        try {
            const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}/schedules/period`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                toast.success('Availability saved successfully');
            } else {
                let errorMessage = 'Failed to save availability';
                try {
                    const errorData = await response.json() as { message?: string; errors?: string[] };
                    errorMessage = errorData.message || errorData.errors?.[0] || errorMessage;
                } catch {
                    const rawText = await response.text();
                    if (rawText) {
                        errorMessage = rawText;
                    }
                }
                toast.error(errorMessage);
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save availability');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="mx-auto max-w-6xl space-y-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
                    <div>
                        <button
                            type="button"
                            onClick={() => navigate('/admin/doctors')}
                            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-primary-600 transition hover:text-primary-700"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Doctors
                        </button>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600">Doctor Availability</p>
                        <h1 className="mt-1 text-3xl font-semibold text-slate-900">Availability</h1>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-[240px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                            <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500" htmlFor="doctor-select">
                                Doctor
                            </label>
                            <select
                                id="doctor-select"
                                value={selectedDoctorId ?? ''}
                                onChange={(event) => {
                                    const nextDoctorId = event.target.value;
                                    setSelectedDoctorId(nextDoctorId);
                                    if (nextDoctorId) {
                                        navigate(`/doctor-availability/${nextDoctorId}`);
                                    }
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-primary-500"
                            >
                                {doctors.map((doctor) => (
                                    <option key={doctor.id} value={doctor.id}>
                                        {doctor.fullName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="button"
                            onClick={() => handleSubmit()}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
                        >
                            <Save className="h-4 w-4" />
                            Save
                        </button>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">Weekly hours</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Configure the availability for this week. Active rows are included in the save payload.
                            </p>
                        </div>

                        <div className="w-full max-w-xs">
                            <label className="mb-1 block text-sm font-medium text-slate-700">Start date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500"
                            />
                        </div>
                    </div>

                    <div className="w-full">
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <div className="mb-2 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">Weekly availability</p>
                                    <p className="text-xs text-slate-500">{enabledCount} active day(s)</p>
                                </div>
                            </div>

                            {days.map((day) => {
                                const isEditing = editingDay === day.dayName;
                                return (
                                    <div
                                        key={day.dayName}
                                        className={`flex flex-col gap-3 rounded-xl border px-4 py-3 shadow-sm transition md:flex-row md:items-center md:justify-between ${day.enabled
                                            ? 'border-slate-200 bg-white'
                                            : 'border-slate-100 bg-slate-100/70 opacity-70'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                aria-label={`Toggle ${day.dayName}`}
                                                onClick={() => toggleDay(day.dayName)}
                                                className={`relative h-6 w-11 rounded-full transition ${day.enabled ? 'bg-primary-600' : 'bg-slate-300'}`}
                                            >
                                                <span
                                                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${day.enabled ? 'left-6' : 'left-1'}`}
                                                />
                                            </button>
                                            <span className={`text-sm font-semibold ${day.enabled ? 'text-slate-900' : 'text-slate-500'}`}>
                                                {day.dayName}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 md:justify-end">
                                            <button
                                                type="button"
                                                onClick={() => setEditingDay(isEditing ? null : day.dayName)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-primary-300 hover:text-primary-600"
                                            >
                                                <Edit3 className="h-4 w-4" />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setEditingDay(day.dayName)}
                                                className={`rounded-lg border px-3 py-2 text-left text-sm font-medium ${day.enabled ? 'border-slate-200 text-slate-700' : 'border-slate-200 text-slate-500'
                                                    }`}
                                            >
                                                {isEditing ? (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="time"
                                                            value={day.startTime}
                                                            onChange={(event) => updateDay(day.dayName, { startTime: event.target.value })}
                                                            className="w-24 rounded border border-slate-200 bg-white px-2 py-1 text-sm"
                                                        />
                                                        <span>-</span>
                                                        <input
                                                            type="time"
                                                            value={day.endTime}
                                                            onChange={(event) => updateDay(day.dayName, { endTime: event.target.value })}
                                                            className="w-24 rounded border border-slate-200 bg-white px-2 py-1 text-sm"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Clock3 className="h-4 w-4" />
                                                        <span>{formatRange(day.startTime, day.endTime)}</span>
                                                    </div>
                                                )}
                                            </button>

                                            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                                                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Slot</span>
                                                <input
                                                    type="number"
                                                    min="15"
                                                    step="15"
                                                    value={day.slotDurationMinutes}
                                                    onChange={(event) =>
                                                        updateDay(day.dayName, { slotDurationMinutes: Number(event.target.value) || 30 })
                                                    }
                                                    className="w-16 border-0 bg-transparent p-0 text-sm outline-none"
                                                />
                                                <span>min</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
