import { useForm } from 'react-hook-form'
import Buttontabi from '../Button/Buttontabi'
import RichTextField from './RichTextField'

// Edits one long text field. It only exists while that field is being edited and has its
// own useForm, so it always starts from what is saved now. (A form shared between fields
// remembers the first value it was given, and saving would put that old text back.)
const RichTextEditForm = ({ name, label, placeholder, value, onSave, onCancel }) => {

  const { control, handleSubmit, formState: { isSubmitting } } = useForm();

  return (
    <div className="row mb-3">
      <form onSubmit={handleSubmit(onSave)}>
        <div className="mb-3 row align-items-center">
          <div className="col-12 col-md-3">
            <label className="form-label">{label}:</label>
          </div>
          <div className="col-12 col-md-9">
            <RichTextField name={name} control={control} label={label} placeholder={placeholder} defaultValue={value} />
          </div>
        </div>

        <div className="float-end">
          <Buttontabi type='button' buttonClass={'secondary btn-sm'} title={"Cancel"} onClick={onCancel} />
          <Buttontabi type='submit' buttonClass={'logo btn-sm'} title={!isSubmitting ? "Save Edit" : "Submitting..."} disabled={isSubmitting} />
        </div>
      </form>
    </div>
  )
}

export default RichTextEditForm
