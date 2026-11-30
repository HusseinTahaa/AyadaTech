import { Save } from 'lucide-react';
import { DoctorSelect } from './DoctorSelect';

type HeaderProps = {
    title: string;
    subtitle: string;
    selectedDoctor: string;
    onDoctorChange: (value: string) => void;
    doctors: string[];
};

export function Header({ title, subtitle, selectedDoctor, onDoctorChange, doctors }: HeaderProps) {
    return (
        <header className="mb-6 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /> Confirmed
                        <span className="ml-3 inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" /> Pending
                        <span className="ml-3 inline-flex h-2.5 w-2.5 rounded-full bg-teal-500" /> Arrived
                    </div>

                    <DoctorSelect value={selectedDoctor} onChange={onDoctorChange} options={doctors} />

                    <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-600"
                    >
                        <Save className="h-4 w-4" />
                        Save
                    </button>
                </div>
            </div>
        </header>
    );
}
