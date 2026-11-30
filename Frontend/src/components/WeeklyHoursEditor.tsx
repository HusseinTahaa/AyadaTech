import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

type WeeklyHourEntry = {
    id: number;
    doctor: string;
    days: string[];
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
};

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const doctors = ['Dr. Maya Chen', 'Dr. Samuel Ortiz', 'Dr. Lina Patel'];

export function WeeklyHoursEditor() {
    const [weeklyHours, setWeeklyHours] = useState<WeeklyHourEntry[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState(doctors[0]);
    const [selectedDays, setSelectedDays] = useState<string[]>(['Monday', 'Wednesday']);
    const [startDate, setStartDate] = useState('2026-07-15');
    const [endDate, setEndDate] = useState('2026-07-31');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');

    const toggleDay = (day: string) => {
        setSelectedDays((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]));
    };

    const handleSave = () => {
        if (selectedDays.length === 0) {
            toast.error('Please select at least one day');
            return;
        }

        if (!startDate || !endDate) {
            toast.error('Please complete the date range');
            return;
        }

        if (startDate > endDate) {
            toast.error('End date must be later than start date');
            return;
        }

        if (startTime >= endTime) {
            toast.error('End time must be later than start time');
            return;
        }

        const newEntry: WeeklyHourEntry = {
            id: Date.now(),
            doctor: selectedDoctor,
            days: selectedDays,
            startDate,
            endDate,
            startTime,
            endTime,
        };

        setWeeklyHours((current) => [...current, newEntry]);
        toast.success('Weekly hours added');
    };

    const handleRemove = (id: number) => {
        setWeeklyHours((current) => current.filter((item) => item.id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">Add weekly hours</h3>
                <p className="mt-1 text-sm text-slate-500">
                    Create a reusable weekly availability schedule for a doctor or staff member.
                </p>

                <div className="mt-6 space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Doctor</label>
                        <select
                            value={selectedDoctor}
                            onChange={(event) => setSelectedDoctor(event.target.value)}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                        >
                            {doctors.map((doctor) => (
                                <option key={doctor} value={doctor}>
                                    {doctor}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Days</label>
                        <div className="flex flex-wrap gap-2">
                            {daysOfWeek.map((day) => {
                                const checked = selectedDays.includes(day);
                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => toggleDay(day)}
                                        className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${checked ? 'border-teal-500 bg-teal-500 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300'
                                            }`}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">From</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(event) => setStartTime(event.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">To</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(event) => setEndTime(event.target.value)}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                            />
                        </div>
                    </div>

                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={handleSave}
                            className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
                        >
                            Save Hours
                        </button>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">Configured weekly hours</h3>
                {weeklyHours.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">No weekly hours configured yet.</p>
                ) : (
                    <ul className="mt-4 divide-y divide-slate-200">
                        {weeklyHours.map((item) => (
                            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                                <div>
                                    <p className="font-medium text-slate-800">{item.doctor}</p>
                                    <p className="text-slate-500">
                                        {item.days.join(', ')} · {item.startDate} to {item.endDate}
                                    </p>
                                    <p className="text-slate-500">
                                        {item.startTime} – {item.endTime}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleRemove(item.id)}
                                    className="rounded p-1 text-red-600 transition hover:bg-red-50"
                                    aria-label={`Remove ${item.doctor}`}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
