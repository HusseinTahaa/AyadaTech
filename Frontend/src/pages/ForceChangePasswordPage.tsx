import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LockKeyhole } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../api';
import { getApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

const schema = z.object({
    newPassword: z
        .string()
        .min(6, 'Password must be at least 6 characters')
        .refine((value) => value !== '12345', 'You must choose a new password different from the temporary one'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
});

type FormData = z.infer<typeof schema>;

export function ForceChangePasswordPage() {
    const navigate = useNavigate();
    const { logout, user } = useAuth();
    const [loading, setLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({ resolver: zodResolver(schema) });

    const mutation = useMutation({
        mutationFn: async (values: FormData) => {
            const userId = user?.userId ?? (() => {
                const storedUser = localStorage.getItem('user');
                if (!storedUser) return null;

                try {
                    return JSON.parse(storedUser).userId as string | undefined;
                } catch {
                    return null;
                }
            })();

            if (!userId) {
                throw new Error('User information is missing. Please sign in again.');
            }

            return authApi.changePassword(userId, values.newPassword);
        },
        onSuccess: () => {
            toast.success('Password changed successfully. Please sign in again.');
            logout();
            navigate('/login', { replace: true });
        },
        onError: (error) => {
            toast.error(getApiError(error));
        },
    });

    const onSubmit = async (data: FormData) => {
        setLoading(true);
        try {
            await mutation.mutateAsync(data);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-500 to-slate-900 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
                <div className="mb-8 flex items-center gap-3">
                    <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                        <LockKeyhole className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Force Change Password</h1>
                        <p className="text-sm text-slate-500">You must set a new password before continuing.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">New Password</label>
                        <input
                            {...register('newPassword')}
                            type="password"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        {errors.newPassword && <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
                        <input
                            {...register('confirmPassword')}
                            type="password"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || mutation.isPending}
                        className="w-full rounded-lg bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                        {loading || mutation.isPending ? 'Updating password...' : 'Change Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}
