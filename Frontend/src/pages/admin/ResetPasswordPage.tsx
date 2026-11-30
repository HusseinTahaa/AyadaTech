import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { receptionistApi } from '../../api';
import type { Doctor, Receptionist } from '../../types';
import { getApiError } from '../../api/client';

export function ResetPasswordPage() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const state = location.state as { receptionist?: Receptionist; doctor?: Doctor } | undefined;
    const receptionist = state?.receptionist;
    const doctor = state?.doctor;
    const targetUserId = receptionist?.userId ?? doctor?.userId ?? id;
    const entityType = receptionist ? 'receptionist' : doctor ? 'doctor' : 'user';
    const backPath = entityType === 'doctor' ? '/admin/doctors' : '/admin/receptionists';

    const title = useMemo(() => receptionist?.fullName ?? doctor?.fullName ?? `Selected ${entityType}`, [doctor, entityType, receptionist]);

    const mutation = useMutation({
        mutationFn: () => receptionistApi.resetPassword(targetUserId ?? ''),
        onSuccess: () => {
            toast.success('Password reset successfully');
            navigate(backPath);
        },
        onError: (error) => {
            toast.error(getApiError(error));
        },
    });

    return (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <button type="button" onClick={() => navigate(backPath)} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary-600">
                <ArrowLeft className="h-4 w-4" /> Back to {entityType === 'doctor' ? 'doctors' : 'receptionists'}
            </button>

            <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
            <p className="mt-2 text-sm text-slate-600">
                You are about to reset the password for <span className="font-semibold text-slate-900">{title}</span>.
            </p>

            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                This action will send a password reset request for the selected {entityType}.
            </div>

            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => navigate(backPath)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={() => mutation.mutate()}
                    disabled={mutation.isPending || !targetUserId}
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                >
                    {mutation.isPending ? 'Processing...' : 'Reset Password'}
                </button>
            </div>
        </div>
    );
}
