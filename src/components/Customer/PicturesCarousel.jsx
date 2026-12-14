import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import Loading from '../LoadingScreens/Loading.jsx'
import ErrorAlert from "../ErrorAlert/ErrorAlert.jsx"
import Carousel from 'react-bootstrap/Carousel';
import CarouselImage from './CarouselImage.jsx';
import urls from "../../util/apiPaths.json";
import RichTextDisplay from '../RichText/RichTextDisplay';
import DeleteLink from '../Display/DeleteLink';
import EditPicture from '../Pictures/EditPicture';
import { useCanEdit } from '../Display/CanEdit';

const PicturesCarousel = ({recordType, id, canDelete}) => {

    // Encode the folder and file names so customers with characters like # or ? in their name still work
    const pictureUrl = (picture) =>
        `${urls.uploadsAPI}/pictures/${encodeURIComponent(selectedCustomer.customer_name)}/${encodeURIComponent(picture.picture_file)}`;

  const [errorMessage, setErrorMessage] = useState("");
    const [isPending, setIsPending] = useState(false);
    const [hasError, setHasError] = useState(false);

    // Grab items from the slices
    const selectedCustomer = useSelector(state => state.scust.customer);

    // which location to show: null for all of them, '' for pictures without one
    const [filter, setFilter] = useState(null);
    const all = selectedCustomer?.pictures ?? [];
    const placeOf = picture => (picture.location ?? '').trim();
    const same = (a, b) => a.toLowerCase() === b.toLowerCase();
    const countAt = place => all.filter(picture => same(placeOf(picture), place)).length;
    const places = [...new Map(all.map(placeOf).filter(Boolean).map(place => [place.toLowerCase(), place])).values()]
        .sort((a, b) => a.localeCompare(b));
    // if the last picture at the chosen place has gone, show everything
    const active = filter !== null && countAt(filter) > 0 ? filter : null;
    const shown = active === null ? all : all.filter(picture => same(placeOf(picture), active));
    // the picture being edited, and the one to show again afterwards
    const [editingId, setEditingId] = useState(null);
    const [lastEdited, setLastEdited] = useState(null);
    const editing = all.find(picture => picture.id === editingId);
    const canEdit = useCanEdit();
    const choices = [[null, 'All', all.length], ...places.map(place => [place, place, countAt(place)]),
        ...(countAt('') ? [['', 'No location', countAt('')]] : [])];

    const openPicture = async (url) => {
       window.open(url, "_blank", "noopener,noreferrer");
      // toast.info(`This would open up the image at ${url}`)
    }


  return (
<>

            {isPending && <Loading />}
            {!isPending && hasError && <ErrorAlert error={errorMessage} />}
            {!isPending && !hasError &&

                <>
        



                  <h5 className="text-center baskerville-font mb-3">Pictures</h5>

                  {selectedCustomer?.pictures?.length < 1 && <p className="text-center">No Pictures recorded for this customer.</p>}

                  {editing &&
                    <EditPicture key={editing.id} picture={editing} src={pictureUrl(editing)} customerId={selectedCustomer.id}
                      onClose={() => { setLastEdited(editing.id); setEditingId(null); }} />
                  }

                  {!editing && places.length > 0 &&
                    <div className="d-flex flex-wrap justify-content-center gap-2 mb-3" role="group" aria-label="Show pictures from">
                      {choices.map(([value, label, count]) =>
                        <button type="button" key={value ?? '*'} aria-pressed={active === value}
                          className={active === value ? 'btn btn-sm btn-tabi-logo' : 'btn btn-sm btn-outline-secondary'}
                          onClick={() => setFilter(value)}>{label} ({count})</button>)}
                    </div>
                  }

                  {!editing && all.length >= 1 &&
                  <>

                    <Carousel key={shown.map(p => p.id).join()} defaultActiveIndex={Math.max(0, shown.findIndex(p => p.id === lastEdited))} interval={null}  data-bs-theme="dark">
                            {shown.map(picture => (
                              <Carousel.Item key={picture.id}>
                                <div onClick={() => openPicture(pictureUrl(picture))}>
                                    <CarouselImage url={pictureUrl(picture)}/>
                                    <Carousel.Caption className="text-white">
                                      <h3>{picture.title}</h3>
                                      {placeOf(picture) && <p className="mb-1"><i className="las la-map-marker"></i> {placeOf(picture)}</p>}
                                      <RichTextDisplay value={picture.notes} />
                                    </Carousel.Caption>
                                </div>
                                {canDelete &&
                                    <div className="d-flex justify-content-center align-items-start gap-3 mt-2">
                                        {canEdit &&
                                            <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${picture.title}`} onClick={() => setEditingId(picture.id)}>Edit</button>}
                                        <DeleteLink url={`${urls.pictureAPI}/${picture.id}`} what={picture.title ? `the picture "${picture.title}"` : 'this picture'} customerId={selectedCustomer.id} />
                                    </div>
                                }
                              </Carousel.Item>
                            ))}
                    </Carousel>

                  </>
                  }

                </>
            }

        </>
  )
}

export default PicturesCarousel





