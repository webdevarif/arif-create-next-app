import {ReactNode} from 'react';
import LocaleSwitcher from '../app/[locale]/_components/common/lang-switcher';

type Props = {
  children?: ReactNode;
  title: string;
};

export default function PageLayout({children, title}: Props) {
  return (
    <>
      <div
      >
        <div style={{maxWidth: 510}}>
          <h1>{title}</h1>
          {children}
          <div style={{marginTop: 24}}>
            <LocaleSwitcher />
          </div>
        </div>
      </div>
    </>
  );
}
