// src/components/providers/redux-provider.tsx
'use client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setUser, clearAuth } from '@/store/authSlice';
import { AppDispatch } from '@/store';

function AuthSyncProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (status === 'loading') {
      dispatch(setUser(null));
      return;
    }

    if (session?.user) {
      dispatch(setUser(session.user as any));
    } else {
      dispatch(clearAuth());
    }
  }, [session, status, dispatch]);

  return <>{children}</>;
}

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthSyncProvider>{children}</AuthSyncProvider>
    </Provider>
  );
}
