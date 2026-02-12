import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const initialState = {
    activeSubscription: null,
    subscriptions: [],
    plans: [],
    dashboardStats: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Subscribe to a plan
export const subscribeToPlan = createAsyncThunk(
    'subscription/subscribe',
    async (planId, thunkAPI) => {
        try {
            const response = await api.post(`/subscriptions/${planId}`);
            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Get my subscription
export const getMySubscription = createAsyncThunk(
    'subscription/getMy',
    async (_, thunkAPI) => {
        try {
            const response = await api.get('/subscriptions/my-subscription');
            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Get all subscriptions (Admin)
export const getAllSubscriptions = createAsyncThunk(
    'subscription/getAll',
    async (_, thunkAPI) => {
        try {
            const response = await api.get('/subscriptions/admin/all');
            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Get all plans
export const getPlans = createAsyncThunk(
    'plans/getAll',
    async (_, thunkAPI) => {
        try {
            const response = await api.get('/plans');

            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Get dashboard stats
export const getDashboardStats = createAsyncThunk(
    'subscription/getDashboardStats',
    async (_, thunkAPI) => {
        try {
            const response = await api.get('/subscriptions/dashboard-stats');
            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const subscriptionSlice = createSlice({
    name: 'subscription',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(subscribeToPlan.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(subscribeToPlan.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.activeSubscription = action.payload;
            })
            .addCase(subscribeToPlan.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getMySubscription.fulfilled, (state, action) => {
                state.activeSubscription = action.payload;
            })
            .addCase(getAllSubscriptions.fulfilled, (state, action) => {
                state.subscriptions = action.payload;
            })
            .addCase(getPlans.fulfilled, (state, action) => {
                state.plans = action.payload;
            })
            .addCase(getDashboardStats.fulfilled, (state, action) => {
                state.dashboardStats = action.payload;
            });
    },
});

export const { reset } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
