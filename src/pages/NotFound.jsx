import { Link, useLocation } from "react-router-dom";

// Shown for any address that no route matches. It sits inside the Layout,
// so the nav bar and side bar are still there.
const NotFound = () => {

  const { pathname } = useLocation();

  return (
    <div className="text-center mt-4">
      <h3 className="noticaText">We couldn't find that page</h3>
      <p>There's nothing at <strong>{pathname}</strong>. The link may be old, or the address may have a typo.</p>
      <Link to={"/"} className="tabi-main-color btn btn-outline-secondary mb-2 tabi-fitbuttons">Go Back Home</Link>
    </div>
  )
}

export default NotFound
