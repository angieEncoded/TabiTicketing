import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import RichTextField from '../RichText/RichTextField'
import { tagsOf } from './tags'


// A small add or edit form, described by a list of fields. It is only mounted while in use,
// so it always starts from the record it was opened on.
//   fields  - [{ name, label, type, required, options, hint, wide, suggestions }]
//             suggestions are added to a comma separated field with a click
//             showIf(values) hides a field; { heading } starts a titled part
//   request - instead of url, when where it goes depends on the answers: values => [url, body]
const RecordForm = ({ fields, record, url, request, method = 'POST', saved, onSaved, onCancel }) => {

  const id = useId();
  const { register, handleSubmit, control, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: Object.fromEntries(fields.filter(field => field.name).map(field => [field.name, record?.[field.name] ?? ''])),
  });

  const submit = async values => {
    try {
      const [to, body] = request ? request(values) : [url, values];
      const response = await fetch(to, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await response.json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      toast.success(saved);
      await onSaved(result);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const suggestions = ({ name, suggestions = [] }) => {
    if (suggestions.length < 1) return null;
    const have = tagsOf(watch(name)).map(tag => tag.toLowerCase());
    const unused = suggestions.filter(tag => !have.includes(tag.toLowerCase()));
    return unused.length > 0 &&
      <div className="d-flex flex-wrap gap-1 mt-1">
        {unused.map(tag =>
          <button type="button" key={tag} className="btn btn-sm btn-outline-secondary py-0" aria-label={`Add ${tag}`}
            onClick={() => setValue(name, [...tagsOf(watch(name)), tag].join(', '))}>+ {tag}</button>)}
      </div>;
  };

  const input = ({ name, label, type = 'text', required, options }) => {
    const rules = required ? { validate: value => String(value).trim() !== '' || `${label} is required.` } : undefined;
    const props = { id: `${id}-${name}`, ...register(name, rules) };
    const invalid = errors[name] ? ' is-invalid' : '';

    if (type === 'richtext') return <RichTextField name={name} control={control} label={label} placeholder={`${label}...`} defaultValue={record?.[name] ?? ''} />;
    if (type === 'select') return (
      <select {...props} className={`form-select${invalid}`}>
        <option value="">Choose...</option>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    );
    return <input type={type} {...props} className={`form-control${invalid}`} />;
  };

  return (
    <form className="form-background mb-3" noValidate
      // forms can sit inside clickable areas
      onSubmit={event => { event.stopPropagation(); handleSubmit(submit)(event); }}>
      <div className="row g-2">
        {fields.filter(field => !field.showIf || field.showIf(watch())).map(field => field.heading ?
          <h6 key={field.heading} className="col-12 border-bottom pb-1 mt-3 mb-0">{field.heading}</h6>
          :
          <div key={field.name} className={field.wide || field.type === 'richtext' ? 'col-12' : 'col-12 col-md-6'}>
            <label htmlFor={`${id}-${field.name}`} className="form-label mb-1">{field.label}</label>
            {input(field)}
            {suggestions(field)}
            {errors[field.name] && <div className="invalid-feedback d-block">{errors[field.name].message}</div>}
            {field.hint && <div className="form-text">{field.hint}</div>}
          </div>)}
      </div>
      <div className="text-end mt-3">
        <Buttontabi type="button" buttonClass="secondary btn-sm" title="Cancel" onClick={onCancel} />
        <Buttontabi type="submit" buttonClass="logo btn-sm" title={isSubmitting ? 'Saving...' : 'Save'} disabled={isSubmitting} />
      </div>
    </form>
  );
};

export default RecordForm;
