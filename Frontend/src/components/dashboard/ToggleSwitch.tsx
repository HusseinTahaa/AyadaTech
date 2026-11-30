type ToggleSwitchProps = {
    enabled: boolean;
    onToggle: () => void;
    disabled?: boolean;
};

export function ToggleSwitch({ enabled, onToggle, disabled = false }: ToggleSwitchProps) {
    return (
        <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            aria-pressed={enabled}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${enabled ? 'bg-teal-500' : 'bg-slate-200'
                } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
        >
            <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-5' : 'translate-x-1'
                    }`}
            />
        </button>
    );
}
