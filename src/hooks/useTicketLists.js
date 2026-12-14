import { useCallback } from 'react'
import { useHistory } from '../components/History/useHistory'
import urls from '../util/apiPaths.json'

const nameIn = (list, code) =>
  [...(list?.items ?? []), ...(list?.removed ?? [])].find(entry => entry.code === code)?.name ?? code;

// what to offer in a drop-down: the list, plus what the ticket already has if that has been removed
const offer = (list, current) => {
  if (!list) return null;
  const items = list.items;
  return current && !items.some(entry => entry.code === current) ? [{ code: current, name: nameIn(list, current) }, ...items] : items;
};

// Ticket statuses and types. Tickets store a code; these turn it into the name to show.
const useTicketLists = () => {
  const { result } = useHistory(urls.picklistAPI);
  const lists = result?.lists;

  return {
    loaded: Boolean(lists),
    statusName: useCallback(code => nameIn(lists?.ticket_status, code), [lists]),
    typeName: useCallback(code => nameIn(lists?.ticket_type, code), [lists]),
    statuses: current => offer(lists?.ticket_status, current),
    types: current => offer(lists?.ticket_type, current),
  };
};

export default useTicketLists;
