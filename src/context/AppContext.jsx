import { createContext, useContext, useEffect, useReducer } from "react";
import ApiService from "../api/api_service";

//Initial State
// Only block the app behind a loader when there's actually a session to
// restore (a token to verify with getUser). Guests have nothing to wait for,
// so the site opens directly with no loading screen / spinner.
const hasToken = typeof window !== 'undefined' && !!window.localStorage.getItem('token');
const initialState = {
    loading: hasToken,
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

    useEffect(() => {
        initializeApp();
    }, []);

    const initializeApp = async () => {
        try {
            await Promise.all([fetchUser()]);
        }
        catch(error) {
            console.log(error);
        } finally {
            dispatch({type: 'SET_LOADING', payload: false});
        }
    };

    const fetchUser = async () => {
        const token = localStorage.getItem('token');
        if(token) {
            ApiService.client.setAuthToken(token);
            const response = await ApiService.getUser();
            dispatch({type: 'SET_USER', payload: response.data});
        }
    };

    const logout = () => {
        ApiService.client.removeAuthToken();
        dispatch({type: 'LOGOUT'});
    }

    return (
        <AppContext.Provider value={{...appState, dispatch, logout}}>
            {children}
        </AppContext.Provider>
    );
}