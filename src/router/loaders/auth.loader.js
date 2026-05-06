import { redirect } from "react-router-dom";

export default function authLoader(isAuthenticated) {
    if(!isAuthenticated) {
        return null;
    }

    return redirect('/user');
};