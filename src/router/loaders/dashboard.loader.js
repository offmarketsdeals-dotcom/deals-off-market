import { redirect } from "react-router-dom";

export default function dashboardLoader(isAuthenticated, user, pathname) {
    if (!isAuthenticated) {
        return redirect('/login');
    }

    // Per spec PHASE 3: until the user completes Buy Box setup, force them
    // through the Buy Box page on any dashboard navigation. Only the Buy Box
    // page itself is exempt so the user can actually fill it.
    if (user && !user.buyBoxCompleted && pathname && !pathname.startsWith('/user/buy-box')) {
        return redirect('/user/buy-box');
    }

    return null;
};