// src/components/providers/redux-provider.tsx
'use client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchSubscriptionData, clearSubscription } from '@/store/subscriptionSlice';
import { AppDispatch } from '@/store';

function SubscriptionSyncProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (session?.user?.id) {
      // Use Redux thunk to fetch subscription data
      dispatch(fetchSubscriptionData());
    } else {
      // Clear subscription data when no session
      dispatch(clearSubscription());
    }
  }, [session?.user?.id, dispatch]);

  return <>{children}</>;
}

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SubscriptionSyncProvider>{children}</SubscriptionSyncProvider>
    </Provider>
  );
}