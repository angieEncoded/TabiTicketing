import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import Modal from 'react-bootstrap/Modal'
import Loading from '../components/LoadingScreens/Loading.jsx'
import CompanyDays from '../components/Schedule/CompanyDays'
import MonthBoard from '../components/Schedule/MonthBoard'
import OnCallRotation from '../components/Schedule/OnCallRotation'
import ScheduleForm from '../components/Schedule/ScheduleForm'
import WeekBoard from '../components/Schedule/WeekBoard'
import { addDays, addMonths, covers, dayLabel, isWeekend, lastFriday, mondayOf, monthWeeks, startingWeek, toDay } from '../components/Schedule/scheduleDates'
import urls from '../util/apiPaths.json'
import CanEdit, { useCanEdit } from '../components/Display/CanEdit'


// Who's where, by the week or by the month
const TabiCalendar = () => {

  const [view, setView] = useState('week');
  const [monday, setMonday] = useState(() => startingWeek());
  const [month, setMonth] = useState(() => toDay(new Date()).slice(0, 7));
  const [board, setBoard] = useState(null);
  const [editing, setEditing] = useState(null); // the entry open in the pop-up
  const [rotationFrom, setRotationFrom] = useState(null); // the rotation is open while set
  const [showCompanyDays, setShowCompanyDays] = useState(false);
  const [alwaysWeekends, setAlwaysWeekends] = useState(false);
  const [person, setPerson] = useState(''); // month view can show one person
  const latest = useRef('');
  const canEdit = useCanEdit();

  const weeks = view === 'month' ? monthWeeks(month) : [[0, 1, 2, 3, 4, 5, 6].map(n => addDays(monday, n))];
  const from = weeks[0][0];
  const to = weeks[weeks.length - 1][6];

  const load = async () => {
    const query = `?from=${from}&to=${to}`;
    latest.current = query;
    try {
      const result = await (await fetch(`${urls.scheduleAPI}${query}`)).json();
      if (latest.current !== query) return; // they've already moved on to other dates
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      setBoard(result);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  useEffect(() => { load(); }, [from, to]);

  if (!board) return <Loading />;

  const today = toDay(new Date());
  // weekends only take up room when something is on them
  const weekendBusy = weeks.flat().filter(isWeekend).some(day =>
    board.entries.some(entry => covers(entry, day)) || board.companyDays.some(other => other.date === day));
  const weekends = alwaysWeekends || weekendBusy;
  const rows = weeks
    .map(days => days.filter(day => weekends || !isWeekend(day)))
    // a month starting on a Saturday would otherwise open with a row of last month
    .filter(days => view === 'week' || days.some(day => day.startsWith(month)));

  const mayChange = userId => canEdit && (board.canScheduleOthers || userId === board.me);
  const addEntry = (userId, day) => setEditing({ userId, scheduled_date: day, type: board.defaultType });
  const pickOnCall = board.canScheduleOthers ? friday => setRotationFrom(friday) : undefined;

  const showWeek = day => {
    setMonday(mondayOf(day));
    setView('week');
  };

  // switching keeps to the dates being looked at
  const changeView = next => {
    if (next === view) return;
    const weekMonth = addDays(monday, 3).slice(0, 7); // where most of the week is
    if (next === 'month') {
      setMonth(weekMonth);
    } else if (weekMonth !== month) {
      let first = `${month}-01`;
      while (isWeekend(first)) first = addDays(first, 1);
      setMonday(month === today.slice(0, 7) ? startingWeek() : mondayOf(first));
    }
    setView(next);
  };

  const step = direction => view === 'week' ? setMonday(addDays(monday, 7 * direction)) : setMonth(addMonths(month, direction));
  const thisOne = () => view === 'week' ? setMonday(startingWeek()) : setMonth(today.slice(0, 7));

  const newEntry = () => {
    const shown = rows.flat().filter(day => view === 'week' || day.startsWith(month));
    addEntry(board.me, shown.includes(today) ? today : shown[0]);
  };

  const changeDefault = async (defaultType) => {
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/preference`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ defaultType }),
      })).json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      setBoard(current => ({ ...current, defaultType }));
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const title = view === 'week'
    ? `Week of ${dayLabel(monday, { month: 'long', day: 'numeric', year: 'numeric' })}`
    : dayLabel(`${month}-01`, { month: 'long', year: 'numeric' });

  return (
    <div className="container-fluid">
      <h2 className="text-center noticaText">Who&apos;s Where</h2>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-2">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="btn-group" role="group" aria-label="View">
            {['week', 'month'].map(name =>
              <button type="button" key={name} aria-pressed={view === name} className={`btn btn-sm ${view === name ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => changeView(name)}>
                {name === 'week' ? 'Week' : 'Month'}
              </button>)}
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Previous ${view}`} onClick={() => step(-1)}>‹</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={thisOne}>This {view}</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Next ${view}`} onClick={() => step(1)}>›</button>
          <strong className="ms-2">{title}</strong>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {board.canScheduleOthers &&
            <>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setRotationFrom(lastFriday(from > today ? from : today))}>On-call rotation</button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowCompanyDays(true)}>Holidays &amp; early outs</button>
            </>}
          <CanEdit>
            <button type="button" className="btn btn-sm btn-tabi-logo" onClick={newEntry}>Add entry</button>
          </CanEdit>
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-end gap-3 mb-2">
        {view === 'month' &&
          <label className="d-flex align-items-center gap-2 mb-0">
            Show
            <select className="form-select form-select-sm w-auto" value={person} onChange={e => setPerson(e.target.value)}>
              <option value="">Everyone</option>
              {board.people.map(other => <option key={other.id} value={other.id}>{other.first_name} {other.last_name}</option>)}
            </select>
          </label>}
        <div className="form-check mb-0">
          <input id="board-weekends" type="checkbox" className="form-check-input" checked={alwaysWeekends} onChange={e => setAlwaysWeekends(e.target.checked)} />
          <label htmlFor="board-weekends" className="form-check-label">Show weekends</label>
        </div>
          <CanEdit>
            <label className="d-flex align-items-center gap-2 mb-0">
              My new entries start as
              <select className="form-select form-select-sm w-auto" value={board.defaultType} onChange={e => changeDefault(e.target.value)}>
                <option value="ONSITE">On site</option>
                <option value="REMOTE">Remote</option>
              </select>
            </label>
          </CanEdit>
      </div>

      {view === 'week' ?
        <WeekBoard board={board} days={rows[0]} today={today} mayChange={mayChange}
          onAdd={addEntry} onOpen={setEditing} onPickOnCall={pickOnCall} />
        :
        <MonthBoard board={board} weeks={rows} month={month} today={today} person={Number(person) || null}
          onAdd={day => addEntry(Number(person) && mayChange(Number(person)) ? Number(person) : board.me, day)}
          onOpen={setEditing} onShowWeek={showWeek} onPickOnCall={pickOnCall} />
      }

      <Modal show={Boolean(editing)} onHide={() => setEditing(null)} size="lg" centered backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>{editing?.id ? 'Calendar entry' : 'New calendar entry'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editing &&
            <ScheduleForm key={editing.id ?? 'new'} entry={editing} schedulable={board.schedulable}
              readOnly={Boolean(editing.id) && !mayChange(editing.userId)}
              onSaved={() => { setEditing(null); load(); }}
              onCancel={() => setEditing(null)} />}
        </Modal.Body>
      </Modal>

      <Modal show={Boolean(rotationFrom)} onHide={() => setRotationFrom(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>On-call rotation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {rotationFrom && <OnCallRotation from={rotationFrom} technicians={board.technicians} onChanged={load} />}
        </Modal.Body>
      </Modal>

      <Modal show={showCompanyDays} onHide={() => setShowCompanyDays(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Holidays &amp; early outs</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showCompanyDays && <CompanyDays from={today} onChanged={load} />}
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default TabiCalendar
