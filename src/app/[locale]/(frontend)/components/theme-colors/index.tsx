import { hexToHSL } from '@/lib/utils';
import React from 'react';

const ThemeColors = () => {
    return (
        <style>{`
            :root {
                --background: 32.73 23.4% 90.78%;
                --foreground: ${hexToHSL('#25211E')};
                --card: 26.67 13.85% 87.25%;
                --card-foreground: ${hexToHSL('#25211E')};
                --popover: 26.67 13.85% 87.25%;
                --popover-foreground: ${hexToHSL('#25211E')};
                --primary: 240 5.9% 10%;
                --primary-foreground: 0 0% 98%;
                --secondary: 240 4.8% 95.9%;
                --secondary-foreground: 240 5.9% 10%;
                --muted: 240 4.8% 95.9%;
                --muted-foreground: 240 3.8% 46.1%;
                --accent: 240 4.8% 95.9%;
                --accent-foreground: 240 5.9% 10%;
                --destructive: 0 84.2% 60.2%;
                --destructive-foreground: 0 0% 98%;
                --warning: 39.84 100% 49.61%;
                --warning-foreground: 0 0% 98%;
                --success: 144.63 64.42% 40.78%;
                --success-foreground: 0 0% 98%;
                --border: 240 5.9% 90%;
                --input: 240 5.9% 90%;
                --ring: 240 10% 3.9%;
                --radius: 0.5rem;
                --chart-1: 173 58% 39%;
                --chart-2: 12 76% 61%;
                --chart-3: 197 37% 24%;
                --chart-4: 43 74% 66%;
                --chart-5: 27 87% 67%;
            }
        `}
        </style>
    )
}

export default ThemeColors;