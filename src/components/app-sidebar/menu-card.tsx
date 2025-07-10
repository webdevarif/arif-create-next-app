import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from '@/components/common/icons';

const MenuCard = () => {
  return (
    <Card className="mx-auto mt-6 max-w-[230px] w-full bg-[#205A52] border-none text-white">
        <CardContent>
            <div className='flex justify-center -mt-7 mb-3'>
                <div className='inline-flex bg-white items-center border-[6px] border-[#0c222c] rounded-full justify-center w-[56px] h-[56px] text-primary [&>svg]:w-[20px] [&>svg]:h-[20px]'>
                    <Icons.usersAlt className='text-[#205A52]'/>
                </div>
            </div>
            <div className='flex flex-col gap-2 text-center'>
                <h3 className='text-lg font-semibold'>Enterprise Team</h3>
                <p className='text-sm text-white/50 font-light mb-4'>Request a quote <br />from our</p>
                <Button variant={'default'} className='w-full bg-white text-[#205A52] font-semibold hover:bg-white/85'>Request a Call</Button>
            </div>
        </CardContent>
    </Card>
  )
}

export default MenuCard;