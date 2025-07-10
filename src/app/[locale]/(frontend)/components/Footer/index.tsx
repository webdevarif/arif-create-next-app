import React from 'react';
import BG from './assets/images/footer-bg.png';
import HIB_LOGO from './assets/images/hib-logo.svg';
import LOGO_LIGHT from './assets/images/logo-light.svg';
import ICON_WHATSAPP from './assets/images/icon-whatsapp.svg';
import ICON_FACEBOOK from './assets/images/icon-facebook.svg';
import ICON_INSTAGRAM from './assets/images/icon-instagram.svg';
import ICON_LINKEDIN from './assets/images/icon-linkedin.svg';
import Image from 'next/image';
import Link from 'next/link';
import { FcIphone } from 'react-icons/fc';
import { IconMail } from '@tabler/icons-react';
import { FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';
import { Button } from '@/components/ui/button';

const Footer = () => {
  return (
    <footer className="footer bg-foregorund text-[20px] font-light text-background pt-[100px] pb-[30px] flex flex-col gap-y-[70px] bg-cover bg-center relative z-[1] before:content-[''] before:absolute before:w-full before:h-full before:bg-foreground before:bg-opacity-85 before:top-0 before:start-0 before:z-[-1]" style={{ backgroundImage: `url('${BG.src}')` }}>

    </footer>
  )
}

export default Footer;