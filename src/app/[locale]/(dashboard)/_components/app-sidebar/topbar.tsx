import React from 'react';
import { Button } from '@/components/ui/button'
import { IconLayoutSidebarRightExpand } from '@tabler/icons-react'

const Topbar = () => {
    return (
        <div className="flex items-center px-4 gap-3 py-2 h-[56px] absolute top-0 start-0 end-0 z-10 bg-muted/40 border-b">
            <h1 className="text-xl font-bold">LOGO</h1>

            <div className='ms-auto inline-flex gap-2'>
                <Button
                    variant={'outline'}
                    size={'icon'}
                    className='h-8 w-8'
                >
                    <IconLayoutSidebarRightExpand className="h-5 w-5" />
                    <span className="sr-only">Toggle Menu</span>
                </Button>
            </div>
        </div>
    )
}

export default Topbar