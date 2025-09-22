import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { balanceService } from '../services/balanceService';
import {
  BalanceState,
  UserRestaurantBalance,
  QrScanData,
  PaymentData,
} from '../types/balanceTypes';

// Initial state
const initialState: BalanceState = {
  userBalances: [],
  selectedRestaurantBalance: null,
  loading: {
    balances: false,
    qrScan: false,
    payment: false,
  },
  error: {
    balances: null,
    qrScan: null,
    payment: null,
  },
};

// Async thunks
export const fetchUserBalances = createAsyncThunk(
  'balance/fetchUserBalances',
  async (_, { rejectWithValue }) => {
    try {
      const response = await balanceService.getUserBalances();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch balances');
    }
  }
);

export const scanQrCode = createAsyncThunk(
  'balance/scanQrCode',
  async (qrData: QrScanData, { rejectWithValue }) => {
    try {
      const response = await balanceService.scanQrCode(qrData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to scan QR code');
    }
  }
);

export const processPayment = createAsyncThunk(
  'balance/processPayment',
  async (paymentData: PaymentData, { rejectWithValue }) => {
    try {
      const response = await balanceService.processPayment(paymentData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to process payment');
    }
  }
);

export const giftPoints = createAsyncThunk(
  'balance/giftPoints',
  async (giftData: PaymentData & { qrCode: string }, { rejectWithValue }) => {
    try {
      const response = await balanceService.giftPoints(giftData);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message);
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to gift points');
    }
  }
);

// Slice
const balanceSlice = createSlice({
  name: 'balance',
  initialState,
  reducers: {
    // Set selected restaurant balance
    setSelectedRestaurantBalance: (state, action: PayloadAction<string>) => {
      const restaurantId = action.payload;
      const balance = state.userBalances.find(
        (b) => b.restaurantId === restaurantId
      );
      state.selectedRestaurantBalance = balance || null;
    },

    // Clear selected restaurant balance
    clearSelectedRestaurantBalance: (state) => {
      state.selectedRestaurantBalance = null;
    },

    // Clear errors
    clearErrors: (state) => {
      state.error = {
        balances: null,
        qrScan: null,
        payment: null,
      };
    },

    // Clear all data
    clearBalances: (state) => {
      state.userBalances = [];
      state.selectedRestaurantBalance = null;
      state.error = {
        balances: null,
        qrScan: null,
        payment: null,
      };
    },
  },
  extraReducers: (builder) => {
    // Fetch user balances
    builder
      .addCase(fetchUserBalances.pending, (state) => {
        state.loading.balances = true;
        state.error.balances = null;
      })
      .addCase(fetchUserBalances.fulfilled, (state, action) => {
        state.loading.balances = false;
        state.userBalances = action.payload;
        // Auto-select first restaurant if none selected
        if (!state.selectedRestaurantBalance && action.payload.length > 0) {
          state.selectedRestaurantBalance = action.payload[0];
        }
      })
      .addCase(fetchUserBalances.rejected, (state, action) => {
        state.loading.balances = false;
        state.error.balances = action.payload as string;

        // If it's an auth error, clear balances
        if (
          action.payload?.toString().includes('401') ||
          action.payload?.toString().includes('Unauthorized')
        ) {
          state.userBalances = [];
          state.selectedRestaurantBalance = null;
        }
      });

    // Scan QR code
    builder
      .addCase(scanQrCode.pending, (state) => {
        state.loading.qrScan = true;
        state.error.qrScan = null;
      })
      .addCase(scanQrCode.fulfilled, (state, action) => {
        state.loading.qrScan = false;
        // Refresh balances after successful scan
        // This will be handled by the component
      })
      .addCase(scanQrCode.rejected, (state, action) => {
        state.loading.qrScan = false;
        state.error.qrScan = action.payload as string;
      });

    // Process payment
    builder
      .addCase(processPayment.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.loading.payment = false;
        // Refresh balances after successful payment
        // This will be handled by the component
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload as string;
      });

    // Gift points
    builder
      .addCase(giftPoints.pending, (state) => {
        state.loading.payment = true;
        state.error.payment = null;
      })
      .addCase(giftPoints.fulfilled, (state, action) => {
        state.loading.payment = false;
        // Refresh balances after successful gift
        // This will be handled by the component
      })
      .addCase(giftPoints.rejected, (state, action) => {
        state.loading.payment = false;
        state.error.payment = action.payload as string;
      });
  },
});

export const {
  setSelectedRestaurantBalance,
  clearSelectedRestaurantBalance,
  clearErrors,
  clearBalances,
} = balanceSlice.actions;

export default balanceSlice.reducer;
