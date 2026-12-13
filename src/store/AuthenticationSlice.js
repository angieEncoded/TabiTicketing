import { createSlice } from "@reduxjs/toolkit";

// isAuthenticated - a user is logged in
// user            - the logged in user's public details from the server (id, names, email, role...)
// sessionChecked  - we have asked the server whether an existing session is still valid.
//                   Until then the app shows a loading screen instead of the login form.
const initialAuthenticationState = { isAuthenticated: false, user: null, sessionChecked: false }

const authenticationSlice = createSlice({
    name: 'Authentication',
    initialState: initialAuthenticationState,
    reducers: {
        loginValid(state, action) {
            state.isAuthenticated = true;
            state.user = action.payload;
            state.sessionChecked = true;
        },
        userUpdated(state, action) {
            state.user = action.payload;
        },
        loginInvalid(state) {
            state.isAuthenticated = false;
            state.user = null;
            state.sessionChecked = true;
        },
        logout(state) {
            state.isAuthenticated = false;
            state.user = null;
            state.sessionChecked = true;
        },
    }
})

export const authenticationActions = authenticationSlice.actions
export default authenticationSlice.reducer;
