import { Button } from '@/components/ui/button'
import { DEFAULT_LOGIN_REDIRECT } from '@/app/[locale]/lib/routes'
import { signIn } from 'next-auth/react'
import React from 'react'
import { FcGoogle } from 'react-icons/fc'

const GoogleLogin = () => {
    const onSubmit= ( provider: "google" )=> {
        signIn(provider, {
            callbackUrl: DEFAULT_LOGIN_REDIRECT,
        });
    }
    return (
        <Button onClick={()=> { onSubmit("google") }} variant={'outline'} className='gap-2 flex-grow'>
            <span className="inline-flex"><FcGoogle className='w-4 h-4' /></span>
            <span className='inline-flex'>Google</span>
        </Button>
    )
}

export default GoogleLogin;