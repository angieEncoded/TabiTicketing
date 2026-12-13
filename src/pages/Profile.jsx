import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import Loading from '../components/LoadingScreens/Loading.jsx'
import { authenticationActions } from '../store/AuthenticationSlice'
import { fetchCurrentUser, savePreferences } from '../util/authApi'
import { applyTheme } from '../util/theme'


const themes = [
  { value: 'LIGHT', title: 'Light' },
  { value: 'DARK', title: 'Dark' },
  { value: 'AUTO', title: 'Match my computer' },
];

// Each person's own choices. They are saved to the account as soon as they're made.
const Profile = () => {

  const [preferences, setPreferences] = useState(null);
  const dispatch = useDispatch();

  // asked for afresh, since the calendar can change one of these too
  useEffect(() => {
    fetchCurrentUser().then(result => {
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setPreferences(result.data.user);
    });
  }, []);

  if (!preferences) return <Loading />;

  const save = async change => {
    const before = preferences;
    // show it straight away, and put it back if it doesn't save
    setPreferences({ ...before, ...change });
    if (change.theme) applyTheme(change.theme);

    const result = await savePreferences(change);
    if (!result.ok) {
      toast.error(result.message);
      setPreferences(before);
      if (change.theme) applyTheme(before.theme);
      return;
    }
    dispatch(authenticationActions.userUpdated(result.data.user));
    toast.success('Preference saved.');
  };

  return (
    <div className="container contain-small-forms">
      <h2 className="text-center noticaText">My Profile</h2>

      <div className="form-background mb-3">
        <fieldset className="mb-3">
          <legend className="fs-6 fw-bold">Theme</legend>
          {themes.map(({ value, title }) =>
            <div className="form-check form-check-inline" key={value}>
              <input type="radio" name="theme" id={`theme-${value}`} className="form-check-input"
                checked={preferences.theme === value} onChange={() => save({ theme: value })} />
              <label className="form-check-label" htmlFor={`theme-${value}`}>{title}</label>
            </div>)}
        </fieldset>

        <label className="form-label fw-bold" htmlFor="default-visit">My new calendar entries start as</label>
        <select id="default-visit" className="form-select w-auto" value={preferences.default_visit_type}
          onChange={e => save({ default_visit_type: e.target.value })}>
          <option value="ONSITE">On site</option>
          <option value="REMOTE">Remote</option>
        </select>
      </div>
    </div>
  )
}

export default Profile
