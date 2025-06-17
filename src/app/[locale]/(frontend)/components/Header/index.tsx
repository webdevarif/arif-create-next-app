// index.ts
"use client";
import React, { useEffect, useState } from 'react';
import { data as initialData, Data } from './data';
import Link from 'next/link';
import Img from 'next/image';

const Header: React.FC = () => {
    const [data, setData] = useState<Data | null>(null);

    useEffect(() => {
        setData(initialData);
    }, []);

    return (
        <header className='header bg-card py-4'>
            <div className="container">
                <div className="header__nav flex gap-2 items-center">
                    {data && (
                        <React.Fragment>
                            <div className="header__logo">
                                <Link href={data.logo.url} className='h-[30px] w-[60px] relative inline-block'>
                                    <Img src={data.logo.image} alt={data.logo.alt} fill objectFit='contain' objectPosition='left'/>
                                </Link>
                            </div>
                            <div className="header__navigation flex-1 flex justify-end gap-x-[60px]">
                                {data.navigation.map((item) => (
                                    <Link className='text-[16px] leading-[24px] font-semibold uppercase tracking-[0.105em] py-2' key={item.handle} href={item.url}>
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </React.Fragment>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;
