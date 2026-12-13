import { useSelector } from 'react-redux'

// Whether this account may change things. The server is what enforces it; this only keeps
// buttons that would be refused out of sight.
export const useCanEdit = () => useSelector(store => store.auth.user?.can_edit !== false);

const CanEdit = ({ children, otherwise = null }) => useCanEdit() ? children : otherwise;

export const ViewOnlyNotice = () =>
  <p className="text-center my-5">Your account can view records but not change them.</p>;

export default CanEdit;
