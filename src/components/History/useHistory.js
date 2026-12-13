import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'


// Fetches one history list. `result` is null until it arrives; `reload` fetches it again.
export const useHistory = (url) => {

  const [result, setResult] = useState(null);

  const reload = async () => {
    try {
      const fetched = await (await fetch(url)).json();
      if (fetched.status !== 200) {
        toast.error(`${fetched.status} ${fetched.message}`);
        return;
      }
      setResult(fetched);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  useEffect(() => { reload(); }, [url]);

  return { result, reload };
};

export const fullName = person => person ? `${person.first_name} ${person.last_name}` : '';
export const shortDate = value => new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' });
