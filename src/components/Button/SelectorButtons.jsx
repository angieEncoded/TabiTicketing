// The row of choices at the top of a page, such as which report to run. They look like the
// buttons in the CRM Tasks menu.
//   options  - [{ key, title, icon }], icon being a Line Awesome class
//   selected - the key of the one being shown
const SelectorButtons = ({ options, selected, onSelect, label }) => (
  <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-2 mb-3 no-print" role="group" aria-label={label}>
    {options.map(({ key, title, icon }) =>
      <button type="button" key={key} aria-pressed={selected === key} onClick={() => onSelect(key)}
        className={`tabi-main-color btn btn-outline-secondary ${selected === key ? 'active text-white' : ''}`} style={{ width: '10rem' }}>
        <i className={`la-3x ${icon}`}></i> <br />{title}
      </button>)}
  </div>
)

export default SelectorButtons
