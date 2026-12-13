import OnCallStrip from './OnCallStrip'
import { clock, companyLabel, covers, dayLabel, timeLabel, whereLabel } from './scheduleDates'
import classes from './WeekBoard.module.css'
import CanEdit from '../Display/CanEdit'


// How many entries a day lists before the rest are folded into "+2 more"
const SHOWN = 4;

// A month as a grid of weeks. Only what is booked is listed, so an empty day means
// everyone is in the office.
//   weeks  - arrays of the days to show in each row
//   person - show only this person's entries, or everyone's when null
const MonthBoard = ({ board, weeks, month, today, person, onAdd, onOpen, onShowWeek, onPickOnCall }) => {

  const entriesOn = day => board.entries
    .filter(entry => covers(entry, day) && (!person || entry.userId === person))
    .sort((a, b) => (a.start_time ?? '').localeCompare(b.start_time ?? '') || a.userId - b.userId);

  return (
    <div className="table-responsive">
      <table className={`table table-bordered ${classes.board} ${classes.month}`}>
        <thead>
          <tr>{weeks[0].map(day => <th key={day}>{dayLabel(day, { weekday: 'short' })}</th>)}</tr>
        </thead>
        {weeks.map(days => (
          <tbody key={days[0]}>
            <OnCallStrip days={days} onCall={board.onCall} onPick={onPickOnCall} />
            <tr>
              {days.map(day => {
                const entries = entriesOn(day);
                const special = board.companyDays.find(other => other.date === day);
                const look = [
                  classes.day,
                  day === today && classes.today,
                  special?.type === 'HOLIDAY' && classes.holiday,
                  !day.startsWith(month) && classes.outside,
                ].filter(Boolean).join(' ');
                const add = `Add on ${dayLabel(day)}`;
                return (
                  <td key={day} className={look}>
                    <div className="d-flex justify-content-between align-items-center">
                      <button type="button" className={classes.date} title={`Show the week of ${dayLabel(day)}`} onClick={() => onShowWeek(day)}>
                        {Number(day.slice(8))}{day === today && ' (today)'}
                      </button>
                      <CanEdit>
                        <button type="button" className={`${classes.add} ${classes.corner}`} aria-label={add} title={add} onClick={() => onAdd(day)}>+</button>
                      </CanEdit>
                    </div>
                    {special && <span className={classes.companyDay}>{companyLabel(special)}</span>}
                    {entries.slice(0, SHOWN).map(entry =>
                      <button type="button" key={entry.id} className={`${classes.entry} ${classes.chip} ${classes[entry.type]}`}
                        title={[`${entry.user?.first_name} ${entry.user?.last_name}`, whereLabel(entry), timeLabel(entry), entry.reason].filter(Boolean).join(' · ')}
                        onClick={() => onOpen(entry)}>
                        {entry.start_time && `${clock(entry.start_time)} `}<strong>{entry.user?.first_name}</strong> {whereLabel(entry)}
                      </button>)}
                    {entries.length > SHOWN &&
                      <button type="button" className={classes.more} onClick={() => onShowWeek(day)}>+{entries.length - SHOWN} more</button>}
                  </td>
                )
              })}
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  )
}

export default MonthBoard
