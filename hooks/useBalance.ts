import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import {
  fetchUserBalances,
  setSelectedRestaurantBalance,
  clearErrors,
  clearBalances,
} from '@/store/slices/balanceSlice';
import { Restaurant } from '@/store/types/balanceTypes';
import { useAuthErrorHandler } from './useAuthErrorHandler';

export const useBalance = () => {
  const dispatch = useDispatch();
  const balance = useSelector((state: RootState) => state.balance);
  const auth = useSelector((state: RootState) => state.auth);

  // Handle auth errors automatically
  useAuthErrorHandler(
    balance.error.balances || balance.error.qrScan || balance.error.payment
  );

  // Get restaurants with balances only
  const restaurantsWithBalances = balance.userBalances
    .filter(
      (balanceItem) =>
        balanceItem.balance > 0 ||
        balanceItem.stars_meal > 0 ||
        balanceItem.stars_drink > 0
    )
    .map((balanceItem) => balanceItem.restaurant)
    .filter(Boolean) as Restaurant[];

  // Get current selected restaurant balance
  const currentBalance = balance.selectedRestaurantBalance
    ? {
        walletBalance: balance.selectedRestaurantBalance.balance,
        drinkPoints: balance.selectedRestaurantBalance.stars_drink,
        mealPoints: balance.selectedRestaurantBalance.stars_meal,
      }
    : {
        walletBalance: 0,
        drinkPoints: 0,
        mealPoints: 0,
      };

  // Actions
  const loadBalances = () => {
    if (auth.isAuthenticated) {
      dispatch(fetchUserBalances());
    }
  };

  const selectRestaurant = (restaurantId: string) => {
    dispatch(setSelectedRestaurantBalance(restaurantId));
  };

  const clearBalanceErrors = () => {
    dispatch(clearErrors());
  };

  const resetBalances = () => {
    dispatch(clearBalances());
  };

  return {
    // State
    userBalances: balance.userBalances,
    selectedRestaurantBalance: balance.selectedRestaurantBalance,
    restaurantsWithBalances,
    currentBalance,
    loading: balance.loading,
    error: balance.error,

    // Actions
    loadBalances,
    selectRestaurant,
    clearBalanceErrors,
    resetBalances,
  };
};
