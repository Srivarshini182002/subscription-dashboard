import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import subscriptionReducer from './subscriptionSlice';
import planReducer from './planSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        subscription: subscriptionReducer,
        plans: planReducer,
    },
});

export default store;
