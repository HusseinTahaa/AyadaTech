import { CalendarDays, LayoutDashboard, Stethoscope, Users } from 'lucide-react';

type SidebarItem = {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    active?: boolean;
};

const frontDeskItems: SidebarItem[] = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Day Calendar', icon: CalendarDays, badge: '24' },
    { label: 'Walk-in', icon: Stethoscope },
];

const manageItems: SidebarItem[] = [
    { label: 'Patients', icon: Users },
    { label: 'Services', icon: Stethoscope },
    { label: 'Availability', icon: CalendarDays, active: true },
];

function SidebarSection({ title, items }: { title: string; items: SidebarItem[] }) {
    return (
        <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">{title}</h3>
            <ul className="space-y-1.5">
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <li key={item.label}>
                            <button
                                type="button"
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${item.active
                                        ? 'bg-teal-500 text-white shadow-sm'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                            >
                                <span className="flex items-center gap-3">
                                    <Icon className="h-4 w-4" />
                                    {item.label}
                                </span>
                                {item.badge ? (
                                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${item.active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                        {item.badge}
                                    </span>
                                ) : null}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export function Sidebar() {
    return (
        <aside className="flex w-full max-w-[280px] flex-col rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm lg:min-h-[760px]">
            <div className="mb-8 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600">
                    <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">ClinicFlow</p>
                    <p className="text-xs text-slate-500">Staff Suite</p>
                </div>
            </div>

            <div className="space-y-6">
                <SidebarSection title="Front Desk" items={frontDeskItems} />
                <SidebarSection title="Manage" items={manageItems} />
            </div>
        </aside>
    );
}
