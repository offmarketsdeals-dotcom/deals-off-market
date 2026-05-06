import { redirect } from "react-router-dom";

export default function dashboardLoader(isAuthenticated) {
    if(isAuthenticated) {
        return null;
    }

    return redirect('/login');
};