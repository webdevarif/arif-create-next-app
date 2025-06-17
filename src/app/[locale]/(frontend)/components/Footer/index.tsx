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
      <div className="footer__middle">
        <div className="container">
          <div className="flex gap-3 lg:gap-x-[60px]">
            <div className="flex-1">
              <div className="footer__block space-y-3">
                <h2 className="text-[48px] leading-[1] font-bold uppercase">Maatwerk met een hart voor hout. </h2>
                <p className='text-[24px] leading-[1.3]'>Voor iedereen die kwaliteit en puurheid waardeert.</p>
              </div>
            </div>
              <div className="w-[15%]">
                <div className="footer__block">
                  <h3 className="text-[20px] leading-[1] mb-3 font-semibold">Algemeen</h3>
                  <ul className="space-y-2">
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Ons verhaal</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Ontwerp</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Projecten</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Tevreden klanten</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Jobs</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Blog</Link></li>
                    <li><Link href={'/'} className='text-[#D9D2CA] hover:text-white transition-all duration-300 ease-linear'>Contact</Link></li>
                  </ul>
                </div>
              </div>
              <div className="space-y-6 w-[23%]">
                <div className="footer__block">
                  <h3 className="text-[20px] leading-[1] mb-3 font-semibold">Conceptstore</h3>
                  <div className="text-[#D9D2CA]">
                    <p>Vesten 17 <br />9120 Beveren</p>
                  </div>
                </div>

                <div className="footer__block">
                  <h3 className="text-[20px] leading-[1] mb-3 font-semibold">Atelier</h3>
                  <div className="space-y-6">
                    <div className="text-[#D9D2CA] space-y-6">
                      <p>Beverpark, Gentseweg 309, unit B1 9120 Beveren</p>
                      <p>KBO BE 0600.975.079</p>
                    </div>
                    <ul className="flex flex-col gap-4">
                      <li>
                        <Link href={'/'} className='flex gap-2 items-center'>
                          <FaPhoneAlt />
                          <span>+32 (0)479 29 80 75 (Mario)</span>
                        </Link>
                      </li>
                      <li>
                        <Link href={'/'} className='flex gap-2 items-center'>
                        <FaPhoneAlt  />
                        <span>+32 (0)472 68 30 40 (Ellen)</span>
                        </Link>
                      </li>
                      <li>
                        <Link href={'/'} className='flex gap-2 items-center'>
                          <IconMail />
                          <span>info@woodenheart.be</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="">
                <div className="inline-flex flex-col gap-5 items-end">
                  <Image src={HIB_LOGO} alt='Hib Logo' />
                  <Image src={LOGO_LIGHT} alt='Hib Logo' />
                </div>
              </div>
          </div>
        </div>
      </div>
      <div className="footer__copyright text-[14px] leading-[1.4] text-[#A59087]">
        <div className="container">
          <div className="flex gap-3">
            <div className="flex gap-3 flex-1 gap-x-[60px]">
              <div>Alle rechten voorbehouden</div>
              <ul className='flex gap-2'>
                <li><Link href={'/'} className='relative flex hover:text-white transition-all duration-300 ease-linear'>Privacybeleid</Link></li>
                <li><Link href={'/'} className='relative before:w-[6px] before:h-[6px] before:content before:bg-[#A59087] before:absolute before:rounded-full before:start-0 before:top-1/2 before:-translate-y-1/2 ps-[15px] flex hover:text-white transition-all duration-300 ease-linear'>Gebruiksvoorwaarden</Link></li>
              </ul>
              <div>Proudly built by <Link href={'/'} className='text-white font-semibold'>Digital Farmers</Link></div>
            </div>
            <div className="">
              <ul className="list-social flex gap-[24px]">
                <li>
                  <Button variant={'link'} size={'icon'} asChild>
                    <Link href={'/'} className='h-[24px] w-[24px]'>
                      <Image src={ICON_WHATSAPP} alt='Whatsapp' />  
                    </Link>
                  </Button>
                </li>
                <li>
                  <Button variant={'link'} size={'icon'} asChild>
                    <Link href={'/'} className='h-[24px] w-[24px]'>
                      <Image src={ICON_FACEBOOK} alt='Whatsapp' />  
                    </Link>
                  </Button>
                </li>
                <li>
                  <Button variant={'link'} size={'icon'} asChild>
                    <Link href={'/'} className='h-[24px] w-[24px]'>
                      <Image src={ICON_INSTAGRAM} alt='Whatsapp' />  
                    </Link>
                  </Button>
                </li>
                <li>
                  <Button variant={'link'} size={'icon'} asChild>
                    <Link href={'/'} className='h-[24px] w-[24px]'>
                      <Image src={ICON_LINKEDIN} alt='Whatsapp' />  
                    </Link>
                  </Button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer;