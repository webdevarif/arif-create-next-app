// src/components/providers/redux-provider.tsx
'use client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setSubscription } from '@/store/subscriptionSlice';

function SubscriptionSyncProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const dispatch = useDispatch();

  useEffect(() => {
    console.log('Session in SubscriptionSyncProvider:', session);
    if (session?.user) {
      dispatch(setSubscription({
        plan: session.user.plan ?? null,
        planLimits: (session.user as any).planLimits ?? null,
        paymentStatus: (session.user as any).paymentStatus ?? null,
      }));
    }
  }, [session, dispatch]);

  return <>{children}</>;
}

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SubscriptionSyncProvider>{children}</SubscriptionSyncProvider>
    </Provider>
  );
}