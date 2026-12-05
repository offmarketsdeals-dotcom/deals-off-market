import { useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BuyBox from './MyBuyBox';

// Public, shareable Buy Box page (route: /buy-box) — the link the client
// sends to buyers.
//   - Logged-in buyers go straight to their dashboard Buy Box (it "stays
//     as it is" per client direction).
//   - Guests get the same form in public mode; on submit we collect
//     name/email/phone, auto-create their account, email login details,
//     and save their Buy Box.
const PublicBuyBox = () => {
  const { isAuthenticated } = useApp();
  // Decide once, on arrival. A guest who submits the form becomes
  // authenticated mid-flow; redirecting then would unmount the form and
  // swallow its thank-you screen.
  const wasAuthenticatedOnArrival = useRef(isAuthenticated).current;
  if (wasAuthenticatedOnArrival) return <Navigate to="/user/buy-box" replace />;
  return <BuyBox publicMode />;
};

export default PublicBuyBox;
