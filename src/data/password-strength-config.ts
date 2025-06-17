// usePasswordStrength.ts
import { useState, useCallback } from 'react';
import { passwordStrength, Option } from 'check-password-strength';

interface PasswordStrengthOption extends Option<string> {
    id: number;
    color: string;
}

export const strengthConfig: [PasswordStrengthOption, ...PasswordStrengthOption[]] = [
    {
        id: 0,
        value: "Too weak",
        minDiversity: 0,
        minLength: 0,
        color: 'bg-destructive',
    },
    {
        id: 1,
        value: "Weak",
        minDiversity: 2,
        minLength: 6,
        color: 'bg-[#E9D957]',
    },
    {
        id: 2,
        value: "Medium",
        minDiversity: 4,
        minLength: 8,
        color: 'bg-warning',
    },
    {
        id: 3,
        value: "Strong",
        minDiversity: 4,
        minLength: 10,
        color: 'bg-success',
    }
];

export const usePasswordStrength = () => {
    const [passwordStrengthText, setPasswordStrengthText] = useState<string>("");
    const [progress, setProgress] = useState<number>(0);
    const [progressColor, setProgressColor] = useState<string>('bg-destructive');

    const handleNewPasswordChange = useCallback((value: string) => {
        if (value.length === 0) {
            setPasswordStrengthText("");
            setProgress(0);
            setProgressColor('bg-destructive');
            return;
        }

        const strength = passwordStrength(value, strengthConfig as any);
        setPasswordStrengthText(strength.value);

        // Find the corresponding strength option to get the color
        const strengthOption = strengthConfig.find(option => option.id === strength.id);

        // Set the progress value and color based on the password strength
        switch (strength.id) {
            case 0:
                setProgress(25);
                break;
            case 1:
                setProgress(50);
                break;
            case 2:
                setProgress(75);
                break;
            case 3:
                setProgress(100);
                break;
            default:
                setProgress(0);
                break;
        }

        if (strengthOption) {
            setProgressColor(strengthOption.color);
        }
    }, []);

    return {
        passwordStrengthText,
        progress,
        progressColor,
        handleNewPasswordChange
    };
};
