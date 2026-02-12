import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const initialState = {
    plans: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Get all plans
export const getPlans = createAsyncThunk('plans/getAll', async (_, thunkAPI) => {
    try {
        const response = await api.get('/plans');
        return response.data;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const planSlice = createSlice({
    name: 'plan',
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
            .addCase(getPlans.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getPlans.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.plans = action.payload;
            })
            .addCase(getPlans.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = planSlice.actions;
export default planSlice.reducer;
