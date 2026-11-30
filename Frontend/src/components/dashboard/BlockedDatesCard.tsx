import { CalendarDays, X } from 'lucide-react';

type BlockedDate = {
    id: number;
    title: string;
    subtitle: string;
};

type BlockedDatesCardProps = {
    dates: BlockedDate[];
    onDelete: (id: number) => void;
};

export function BlockedDatesCard({ dates, onDelete }: BlockedDatesCardProps) {
    return (
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-900">Blocked Dates</h2>
                <button type="button" className="text-sm font-medium text-teal-600">
                    Manage
                </button>
            </div>

            <div className="space-y-3">
                {dates.map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                                <CalendarDays className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                                <p className="text-sm text-slate-500">{item.subtitle}</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>

            <button
                type="button"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-dashed border-teal-300 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
            >
                <span className="text-lg leading-none">+</span>
                Block Dates
            </button>
        </section>
    );
}
