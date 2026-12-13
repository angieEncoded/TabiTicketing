import OnCallStrip from './OnCallStrip'
import { clock, companyLabel, covers, dayLabel, isWeekend, timeLabel, whereLabel } from './scheduleDates'
import { toPlainText } from '../RichText/richText'
import classes from './WeekBoard.module.css'


// A row for each person, a column for each day. Anything not booked means they're in the
// office.
const WeekBoard = ({ board, days, today, mayChange, onAdd, onOpen, onPickOnCall }) => {

  const companyDay = day => board.companyDays.find(other => other.date === day);

  const columnClass = day => [
    day === today && classes.today,
    companyDay(day)?.type === 'HOLIDAY' && classes.holiday,
  ].filter(Boolean).join(' ') || undefined;

  // what an empty day says
  const unbooked = day => {
    const special = companyDay(day);
    if (special?.type === 'HOLIDAY') return 'Holiday';
    if (isWeekend(day)) return '—';
    return special ? `Office until ${clock(special.leave_time)}` : 'Office';
  };

  return (
    <div className="table-responsive">
      <table className={`table table-bordered ${classes.board}`}>
        <thead>
          <tr>
            <th className={classes.name}>Who</th>
            {days.map(day =>
              <th key={day} className={columnClass(day)}>
                {dayLabel(day)}{day === today && ' (today)'}
                {companyDay(day) && <span className={classes.companyDay}>{companyLabel(companyDay(day))}</span>}
              </th>)}
          </tr>
          <OnCallStrip days={days} onCall={board.onCall} onPick={onPickOnCall} labelColumn />
        </thead>
        <tbody>
          {board.people.map(person => (
            <tr key={person.id}>
              <th scope="row">{person.first_name} {person.last_name}</th>
              {days.map(day => {
                const entries = board.entries.filter(entry => entry.userId === person.id && covers(entry, day));
                const add = `Add for ${person.first_name} ${person.last_name} on ${dayLabel(day)}`;
                return (
                  <td key={day} className={columnClass(day)}>
                    {entries.map(entry =>
                      <button type="button" key={entry.id} className={`${classes.entry} ${classes[entry.type]}`}
                        title={toPlainText(entry.notes) || undefined} onClick={() => onOpen(entry)}>
                        <strong>{whereLabel(entry)}</strong>
                        <span className="d-block">
                          {timeLabel(entry)}{entry.reason && ` · ${entry.reason}`}{entry.ticketId && ` (#${entry.ticketId})`}
                        </span>
                      </button>)}

                    {entries.length < 1 && (mayChange(person.id) ?
                      <button type="button" className={classes.office} aria-label={add} title={add} onClick={() => onAdd(person.id, day)}>{unbooked(day)}</button>
                      : <span className={classes.office}>{unbooked(day)}</span>)}

                    {entries.length > 0 && mayChange(person.id) &&
                      <button type="button" className={classes.add} aria-label={add} title={add} onClick={() => onAdd(person.id, day)}>+</button>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default WeekBoard
