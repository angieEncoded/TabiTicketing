import { useSelector } from 'react-redux'
import { useHistory } from '../components/History/useHistory'
import Loading from '../components/LoadingScreens/Loading.jsx'
import CompanySettings from '../components/Settings/CompanySettings'
import PickListCard from '../components/Settings/PickListCard'
import urls from '../util/apiPaths.json'

// Settings for the whole application. Your own preferences are under Profile.
const Settings = () => {

  const role = useSelector(store => store.auth.user?.role);
  const { result, reload } = useHistory(urls.picklistAPI);
  const manages = ['MGMT', 'SYSADMIN'].includes(role);

  return (
    <div className="container">
      <h2 className="text-center noticaText my-3">Settings</h2>

      {manages &&
        <>
          <h4 className="baskerville-font">Company</h4>
          <CompanySettings />
        </>
      }

      <h4 className="baskerville-font">Drop-down lists</h4>
      <p className="text-muted">What the forms offer to choose from. Renaming or removing something leaves records already saved as they are.</p>

      {!result && <Loading />}
      {result &&
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3 mb-4">
          {Object.entries(result.lists).map(([list, { title, items }]) =>
            <div className="col" key={list}>
              <PickListCard list={list} title={title} items={items} onChanged={reload} />
            </div>)}
        </div>
      }
    </div>
  );
};

export default Settings;
