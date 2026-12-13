import { isBlank } from '../../util/emptyValues';

// A saved value on a detail screen, or a quiet placeholder when there isn't one
const FieldValue = ({ value }) =>
  isBlank(value) ? <span className="text-muted fst-italic">Not entered</span> : value;

export default FieldValue;
