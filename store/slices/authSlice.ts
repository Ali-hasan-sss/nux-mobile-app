import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  AuthState,
  AuthTokens,
  LoginRequest,
  RegisterUserRequest,
  RegisterRestaurantRequest,
  User,
  Restaurant,
} from '../types/authTypes';
import { authService } from '../services/authService';
import { CrossPlatformStorage } from '../services/crossPlatformStorage';

// Initial state
const initialState: AuthState = {
  user: null,
  restaurant: null,
  tokens: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
};

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);

      // Save to secure storage
      await CrossPlatformStorage.saveTokens(response.tokens);
      await CrossPlatformStorage.saveUser(response.user);
      if (response.restaurant) {
        await CrossPlatformStorage.saveRestaurant(response.restaurant);
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error.message || 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const loginAdmin = createAsyncThunk(
  'auth/loginAdmin',
  async (credentials: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authService.adminLogin(credentials);

      // Save to secure storage
      await CrossPlatformStorage.saveTokens(response.tokens);
      await CrossPlatformStorage.saveUser(response.user);

      return response;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error.message || 'Admin login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData: RegisterUserRequest, { rejectWithValue }) => {
    try {
      const response = await authService.registerUser(userData);

      // Save to secure storage
      await CrossPlatformStorage.saveTokens(response.tokens);
      await CrossPlatformStorage.saveUser(response.user);

      return response;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        'Registration failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const registerRestaurant = createAsyncThunk(
  'auth/registerRestaurant',
  async (restaurantData: RegisterRestaurantRequest, { rejectWithValue }) => {
    try {
      const response = await authService.registerRestaurant(restaurantData);

      // Save to secure storage
      await CrossPlatformStorage.saveTokens(response.tokens);
      await CrossPlatformStorage.saveUser(response.user);
      if (response.restaurant) {
        await CrossPlatformStorage.saveRestaurant(response.restaurant);
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        'Restaurant registration failed';
      return rejectWithValue(errorMessage);
    }
  }
);

// Initialize auth state from secure storage
export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Initializing auth from secure storage...');

      const [tokens, user, restaurant] = await Promise.all([
        CrossPlatformStorage.getTokens(),
        CrossPlatformStorage.getUser(),
        CrossPlatformStorage.getRestaurant(),
      ]);

      if (tokens && user) {
        console.log('✅ Found existing session for:', user.email);
        return { user, restaurant, tokens };
      } else {
        console.log('ℹ️ No existing session found');
        return null;
      }
    } catch (error: any) {
      console.error('❌ Failed to initialize auth:', error);
      return rejectWithValue('Failed to initialize authentication');
    }
  }
);

// Logout thunk
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🚪 Logging out...');
      await CrossPlatformStorage.clearAll();
      console.log('✅ Logout successful');
      return null;
    } catch (error: any) {
      console.error('❌ Logout error:', error);
      return rejectWithValue('Logout failed');
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setTokens: (state, action: PayloadAction<AuthTokens>) => {
      state.tokens = action.payload;
      // Save to secure storage in background
      CrossPlatformStorage.saveTokens(action.payload).catch(console.error);
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        // Save updated user to secure storage
        CrossPlatformStorage.saveUser(state.user).catch(console.error);
      }
    },
  },
  extraReducers: (builder) => {
    // Initialize auth
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.restaurant = action.payload.restaurant;
          state.tokens = action.payload.tokens;
          state.isAuthenticated = true;
        }
        state.error = null;
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Login user
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.restaurant = action.payload.restaurant || null;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Login admin
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Register user
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Register restaurant
    builder
      .addCase(registerRestaurant.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerRestaurant.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.restaurant = action.payload.restaurant || null;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerRestaurant.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.restaurant = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // Force logout even if it failed
        state.user = null;
        state.restaurant = null;
        state.tokens = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, setTokens, updateUser } = authSlice.actions;
export default authSlice.reducer;
