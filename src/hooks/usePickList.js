import { useHistory } from '../components/History/useHistory'
import urls from '../util/apiPaths.json'

// The names on one managed list, or null until they arrive. "Other" goes at the end.
// `current` is what a record being edited already has, which stays on offer even
// if it has since come off the list.
const usePickList = (list, current) => {
  const { result } = useHistory(urls.picklistAPI);
  if (!result) return null;
  const names = result.lists[list].items.map(item => item.name);
  if (current && !names.includes(current)) names.unshift(current);
  const other = name => /^other\b/i.test(name);
  return [...names.filter(name => !other(name)), ...names.filter(other)];
};

export default usePickList;
