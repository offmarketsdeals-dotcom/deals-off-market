import { redirect } from "react-router-dom";

export default function dashboardLoader(isAuthenticated, user, pathname) {
    if (!isAuthenticated) {
        // SELL buttons route here; new sellers should sign up, not log in.
        if (pathname === '/user/post-property') return redirect('/signup');
        return redirect('/login');
    }

    // Buy Box is optional, not a gate. Users without a completed Buy Box
    // still receive all deals (broad match) and must be able to navigate
    // freely — especially to /user/inbox?chatId=... deep links from
    // "Send a message" CTAs on property detail / cards. Earlier this
    // loader force-redirected every dashboard route to /user/buy-box,
    // which caused "Chat opened" toasts to fire while the user landed
    // on Buy Box instead of the actual chat.
    return null;
};