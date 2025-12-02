/**
 * Password Validation Utilities
 * Validates password strength and provides feedback
 */

export interface PasswordStrength {
    score: number; // 0-4 (weak to strong)
    feedback: string[];
    isValid: boolean;
}

export const validatePasswordStrength = (password: string): PasswordStrength => {
    const feedback: string[] = [];
    let score = 0;

    // Check minimum length
    if (password.length < 8) {
        feedback.push('At least 8 characters required');
    } else {
        score++;
    }

    // Check for uppercase
    if (!/[A-Z]/.test(password)) {
        feedback.push('Add an uppercase letter');
    } else {
        score++;
    }

    // Check for lowercase
    if (!/[a-z]/.test(password)) {
        feedback.push('Add a lowercase letter');
    } else {
        score++;
    }

    // Check for numbers
    if (!/[0-9]/.test(password)) {
        feedback.push('Add a number');
    } else {
        score++;
    }

    // Check for special characters
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        feedback.push('Add a special character (!@#$%^&*)');
    } else {
        score++;
    }

    // Password is valid if score is at least 3 (8+ chars, and 2 other requirements)
    const isValid = password.length >= 8 && score >= 3;

    return {
        score: Math.min(score, 4),
        feedback,
        isValid
    };
};

export const getPasswordStrengthLabel = (score: number): string => {
    switch (score) {
        case 0:
        case 1:
            return 'Weak';
        case 2:
            return 'Fair';
        case 3:
            return 'Good';
        case 4:
            return 'Strong';
        default:
            return 'Weak';
    }
};

export const getPasswordStrengthColor = (score: number): string => {
    switch (score) {
        case 0:
        case 1:
            return '#ef4444'; // red
        case 2:
            return '#f59e0b'; // orange
        case 3:
            return '#10b981'; // green
        case 4:
            return '#0d9488'; // teal
        default:
            return '#ef4444';
    }
};
