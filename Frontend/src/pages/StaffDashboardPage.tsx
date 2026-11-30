import { WeeklyHoursEditor } from '../components/WeeklyHoursEditor';

export function StaffDashboardPage() {
    return (
        <div className="min-h-screen bg-slate-50 p-4 text-slate-900 lg:p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold text-slate-900">Staff Dashboard</h1>
                    <p className="mt-1 text-sm text-slate-500">Clinic - Admin, Receptionist & Doctor Flows</p>
                </div>

                <WeeklyHoursEditor />
            </div>
        </div>
    );
}
