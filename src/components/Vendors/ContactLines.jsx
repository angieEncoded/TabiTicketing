import CopyButton from '../Display/CopyButton'

// One labelled, copyable value. Nothing filled in, nothing shown.
export const Line = ({ label, value, children }) => value ?
  <div>
    <span className="text-muted">{label}:</span> {children ?? value}
    <CopyButton value={value} label={label} />
  </div> : null;

export const PersonDetails = ({ person }) => (
  <>
    <div><strong>{person.name}</strong>{person.job_title && <span className="text-muted"> · {person.job_title}</span>}</div>
    <Line label="Work" value={person.work_phone}>{person.work_phone}{person.extension && ` ext. ${person.extension}`}</Line>
    <Line label="Cell" value={person.cell_phone} />
    <Line label="Email" value={person.email} />
  </>
);
