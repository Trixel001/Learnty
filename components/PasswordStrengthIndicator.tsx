import React from 'react';
import { validatePasswordStrength, getPasswordStrengthLabel, getPasswordStrengthColor } from '../utils/passwordValidation';

interface PasswordStrengthIndicatorProps {
    password: string;
    show: boolean;
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password, show }) => {
    if (!show || !password) return null;

    const strength = validatePasswordStrength(password);
    const label = getPasswordStrengthLabel(strength.score);
    const color = getPasswordStrengthColor(strength.score);

    return (
        <div className="mt-2 space-y-2">
            {/* Strength bar */}
            <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((index) => (
                    <div
                        key={index}
                        className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{
                            backgroundColor: index < strength.score ? color : '#334155'
                        }}
                    />
                ))}
            </div>

            {/* Label and feedback */}
            <div className="flex items-center justify-between text-xs">
                <span style={{ color }} className="font-medium">
                    {label}
                </span>
                {!strength.isValid && strength.feedback.length > 0 && (
                    <span className="text-slate-400">
                        {strength.feedback[0]}
                    </span>
                )}
            </div>

            {/* All feedback items */}
            {!strength.isValid && strength.feedback.length > 1 && (
                <ul className="text-xs text-slate-400 space-y-1 mt-1">
                    {strength.feedback.slice(1).map((item, index) => (
                        <li key={index} className="flex items-center gap-1">
                            <span className="text-slate-600">•</span>
                            {item}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default PasswordStrengthIndicator;
