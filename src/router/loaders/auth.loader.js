import { redirect } from "react-router-dom";

export default function authLoader(isAuthenticated, user) {
    if (!isAuthenticated) {
        return null;
    }

    // Per spec PHASE 3: after signup (and any time the user hasn't completed
    // Buy Box yet), route them to the Buy Box setup page. Existing users with
    // a completed Buy Box go to the dashboard.
    if (user && !user.buyBoxCompleted) {
        return redirect('/user/buy-box');
    }

    return redirect('/user');
};