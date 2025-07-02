'use client';
import React from 'react'
import { Store } from '@/types/storeTypes';
import CustomCard from '@/components/common/custom-card';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AddOrderFormProps {
  store: Store | null;
  onSuccess: () => void;
}

const AddOrderForm = ({ store, onSuccess }: AddOrderFormProps) => {
  return (
    <CustomCard>
        <CardHeader className='p-4 xl:p-6'>
            <CardTitle>
                <h2 className="text-xl font-medium uppercase">Add Order</h2>
            </CardTitle>
        </CardHeader>
        <CardContent className='border-t border-white/10 p-4 xl:p-6'>
        Lorem, ipsum dolor sit amet consectetur adipisicing elit. Et, voluptatum omnis nesciunt nihil recusandae ut deleniti tempora doloribus vero iusto ipsam harum, suscipit autem beatae voluptates odit reiciendis voluptatibus repellendus.

        </CardContent>
    </CustomCard>
  )
}

export default AddOrderForm