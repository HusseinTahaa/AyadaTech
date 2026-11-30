import { Pencil } from 'lucide-react';
import { ToggleSwitch } from './ToggleSwitch';

type AvailabilityDay = {
    id: string;
    day: string;
    time: string;
    enabled: boolean;
    disabled?: boolean;
};

type WeeklyAvailabilityCardProps = {
    days: AvailabilityDay[];
    onToggle: (id: string) => void;
};

export function WeeklyAvailabilityCard({ days, onToggle }: WeeklyAvailabilityCardProps) {
    return (
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900">Availability</h2>
                <button type="button" className="text-sm font-medium text-teal-600">
                    Edit All
                </button>
            </div>

            <div className="space-y-3">
                {days.map((day) => (
                    <div
                        key={day.id}
                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    >
                        <div className="flex items-center gap-3">
                            <ToggleSwitch enabled={day.enabled} onToggle={() => onToggle(day.id)} disabled={day.disabled} />
                            <div>
                                <p className="text-sm font-semibold text-slate-900">{day.day}</p>
                                <p className={`text-sm ${day.enabled ? 'text-slate-500' : 'text-slate-400'}`}>
                                    {day.time}
                                </p>
                            </div>
                        </div>

                        <button type="button" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
                            <Pencil className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
