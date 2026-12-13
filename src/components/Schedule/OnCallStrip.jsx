import { addDays, dayLabel, lastFriday } from './scheduleDates'
import classes from './WeekBoard.module.css'


// A band across a week saying who is on call. A turn runs Friday to Friday, so a week
// usually shows two people: one until Thursday and the next from Friday.
//   onPick - given to managers: opens the rotation at that week
const OnCallStrip = ({ days, onCall, onPick, labelColumn }) => {

  const turns = [];
  for (const day of days) {
    const friday = lastFriday(day);
    const current = turns[turns.length - 1];
    if (current?.friday === friday) current.span++;
    else turns.push({ friday, span: 1 });
  }

  return (
    <tr className={classes.strip}>
      {labelColumn && <th scope="row">On call</th>}
      {turns.map(({ friday, span }) => {
        const user = onCall.find(week => week.start_date === friday)?.user;
        const name = user ? `${user.first_name} ${user.last_name}` : 'not set';
        const text = labelColumn ? name : `On call: ${name}`;
        const range = `On call from ${dayLabel(friday)} to ${dayLabel(addDays(friday, 7))}`;
        const look = `${classes.turn} ${user ? '' : classes.unset}`;
        return (
          <td key={friday} colSpan={span}>
            {onPick ?
              <button type="button" className={look} title={`${range}. Click to change.`} onClick={() => onPick(friday)}>{text}</button>
              : <span className={look} title={range}>{text}</span>}
          </td>
        )
      })}
    </tr>
  )
}

export default OnCallStrip
