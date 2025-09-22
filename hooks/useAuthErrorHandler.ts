import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { logout } from '@/store/slices/authSlice';
import { clearBalances } from '@/store/slices/balanceSlice';

export const useAuthErrorHandler = (error: any) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (error) {
      const errorMessage = error?.message || error?.toString() || '';

      // Check if it's an authentication error
      if (
        errorMessage.includes('401') ||
        errorMessage.includes('Unauthorized') ||
        errorMessage.includes('Token expired') ||
        errorMessage.includes('Invalid token') ||
        error?.response?.status === 401
      ) {
        console.log('🚪 Auto-logout due to auth error:', errorMessage);

        // Clear all data and logout
        dispatch(logout());
        dispatch(clearBalances());
      }
    }
  }, [error, dispatch]);
};
