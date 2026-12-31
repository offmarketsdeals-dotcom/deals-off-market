import { createContext, useContext, useEffect, useReducer, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import ApiService from "../api/api_service";

//Initial State
// Only block the app behind a loader when there's actually a session to
// restore (a token to verify with getUser). Guests have nothing to wait for,
// so the site opens directly with no loading screen / spinner.
const hasToken = typeof window !== 'undefined' && !!window.localStorage.getItem('token');
const initialState = {
    loading: hasToken,
    authError: false,
    isAuthenticated: false,
    user: null,
    dispatch: () => {},
    logout: () => {},
};

//Context
const AppContext = createContext(initialState);
export const useApp = () => useContext(AppContext);

//Reducer
const appReducer = (state, action) => {
    switch(action.type) {
        case 'SET_USER': {
            return {
                ...state,
                user: action.payload,
                isAuthenticated: true,
            }
        }
        case 'SET_AUTH_ERROR': {
            return {
                ...state,
                authError: action.payload,
            }
        }
        case 'SET_LOADING': {
            return {
                ...state,
                loading: action.payload,
            }
        }
        case 'LOGOUT': {
            return {
                ...state,
                isAuthenticated: false,
                user: null,
            };
        }
        default:
            return state;
    }
}

export default function AppContextWrapper({children}) {
    const [appState, dispatch] = useReducer(appReducer, initialState);
    const queryClient = useQueryClient();

    // Never let one account's cached data (subscription tier, chats, saved
    // properties, buy box...) leak to the next account on a shared browser:
    // drop the whole cache on logout and when the signed-in user changes.
    // Signing in does the same, so masked visitor data is replaced by full
    // addresses without a page refresh. Restoring a saved session on page load
    // is not a sign-in (nothing masked was fetched), so it refetches nothing:
    // a second load would count the property view twice.
    const lastUserIdRef = useRef(null);
    const restoringRef = useRef(hasToken);
    useEffect(() => {
        const id = appState.user?._id || null;
        if (lastUserIdRef.current !== id) {
            if (!id) {
                queryClient.clear();
            } else if (!restoringRef.current) {
                queryClient.getMutationCache().clear();
                queryClient.resetQueries();
            }
        }
        lastUserIdRef.current = id;
        if (!appState.loading) restoringRef.current = false;
    }, [appState.user?._id, appState.loading, queryClient]);

    useEffect(() => {
        initializeApp();
    }, []);

    // A deal was saved or removed somewhere: drop the cached watchlist batches
    // that are not on screen and refresh the ones that are.
    useEffect(() => {
        const onChanged = () => {
            queryClient.removeQueries({ queryKey: ['watchlist-feed'], type: 'inactive' });
            queryClient.invalidateQueries({ queryKey: ['watchlist-feed'] });
        };
        window.addEventListener('watchlist:changed', onChanged);
        return () => window.removeEventListener('watchlist:changed', onChanged);
    }, [queryClient]);

    // Fired by the API client when a request with a token gets a 401.
    useEffect(() => {
        const onExpired = () => dispatch({type: 'LOGOUT'});
        window.addEventListener('auth:expired', onExpired);
        return () => window.removeEventListener('auth:expired', onExpired);
    }, []);

    const initializeApp = async () => {
        dispatch({type: 'SET_AUTH_ERROR', payload: false});
        try {
            // Admin "Login as User" opens /?impersonate=<token>
            const params = new URLSearchParams(window.location.search);
            const impersonate = params.get('impersonate');
            if (impersonate) {
                localStorage.setItem('token', impersonate);
                ApiService.client.setAuthToken(impersonate);
                params.delete('impersonate');
                const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}${window.location.hash || ''}`;
                window.history.replaceState({}, '', next || '/');
            }
            await fetchUser();
        }
        catch(error) {
            console.error('Could not restore session', error);
            // Keep the token: only a real "not authorized" answer should log
            // the user out. A network blip / 5xx just shows a retry screen.
            dispatch({type: 'SET_AUTH_ERROR', payload: true});
        } finally {
            dispatch({type: 'SET_LOADING', payload: false});
        }
    };

    const retryInit = () => {
        dispatch({type: 'SET_LOADING', payload: true});
        initializeApp();
    };

    const isAuthRejection = (e) => {
        const code = e?.response?.status ?? e?.statusCode;
        return code === 401 || code === 403;
    };

    const fetchUser = async () => {
        const token = localStorage.getItem('token');
        if(!token) return;
        ApiService.client.setAuthToken(token);
        let lastError;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const response = await ApiService.getUser();
                dispatch({type: 'SET_USER', payload: response.data});
                return;
            } catch (e) {
                lastError = e;
                if (isAuthRejection(e)) {
                    // Token is invalid/expired: treat as a normal logout.
                    ApiService.client.removeAuthToken();
                    return;
                }
                await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
            }
        }
        throw lastError;
    };

    const logout = () => {
        ApiService.client.removeAuthToken();
        dispatch({type: 'LOGOUT'});
    }

    // From the "can't reach server" screen: drop the saved session and continue as a guest.
    const continueAsGuest = () => {
        ApiService.client.removeAuthToken();
        dispatch({type: 'LOGOUT'});
        dispatch({type: 'SET_AUTH_ERROR', payload: false});
    }

    return (
        <AppContext.Provider value={{...appState, dispatch, logout, retryInit, continueAsGuest}}>
            {children}
        </AppContext.Provider>
    );
}