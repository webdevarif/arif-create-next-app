import {ReactNode} from 'react';
import BG from '@/app/[locale]/(frontend)/components/Footer/footer-bg.svg';
import ReviewCarousel from '@/app/[locale]/_components/common/review-carousel';
import { Heading, Text } from '../common/typography';
import { cn } from '@/app/[locale]/lib/utils';

type Props = {
    children?: ReactNode;
    title?: string;
    description?: string;
    className?: string;
};

export default function AuthLayout({ 
    children,
    title,
    description,
    className
}: Props) {
    return (
        <div className='auth-layout bg-card grid grid-cols-1 lg:grid-cols-2 min-h-screen'>
            <div className="auth-layout__banner bg-success text-success-foreground p-8 overflow-hidden bg-cover bg-center flex flex-col justify-center items-center" style={{backgroundImage: `url(${BG.src})`}}>
                <ReviewCarousel />
            </div>
            <div className={cn('auth-layout__content p-8 flex flex-col gap-4 w-full justify-center h-full', className)}>
                { title && description && (
                <header className="mb-8 space-y-2 text-center">
                    { title && <Heading as='h2' size="2xl" className='font-hind-siliguri'>{title}</Heading> }
                    { description && <Text as='p' size="sm" className='font-hind-siliguri'>{description}</Text> }
                </header>
                )}
                <div>
                    {children}
                </div>
            </div>
        </div>
    );
}
