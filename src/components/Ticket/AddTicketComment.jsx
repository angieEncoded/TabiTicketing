import React from 'react';
import { useForm } from "react-hook-form";
import Buttontabi from "../Button/Buttontabi";
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import urls from "../../util/apiPaths.json";
import { getSelectedTicketData } from "../../util/helperFunctions"
import RichTextField from '../RichText/RichTextField';

const AddTicketComment = () => {



  const [isPending, setIsPending] = useState(false);
  const selectedTicket = useSelector(state => state.sticket.ticket);

  const dispatch = useDispatch();


  // registration for the react form
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isValid, dirtyFields, isSubmitSuccessful },
  } = useForm({
    mode: 'onChange',
    defaultValues: { comment: '' },
  })

  const cancelTask = () => {
    reset();
  }


  const onSubmit = async (formData) => {

    setIsPending(true); // invoke our spinner

    const formPost = {
      ...formData, // the server records the logged in user as the author
    }

    try {

      const results = await fetch(`${urls.ticketAPI}/comment/${selectedTicket.id}`, {
        method: "POST",
        headers: {
          "Content-Type": 'application/json'
        },
        body: JSON.stringify(formPost)
      })


      // if server cannot respond
      if (!results.ok) {
        // !!! TODO - logging here
        setIsPending(false);
        toast.error(`${results.status}:${results.statusText}`);
        return;
      }

      const serverResponse = await results.json();

      // The server may respond with a validation error, capture that here with feedback for the user
      if (serverResponse.error && serverResponse.error.length > 1) {
        // !!! TODO - logging here
        setIsPending(false);
        toast.error(`Server responded with: ${serverResponse.error}`);
        return;
      }

      if (serverResponse.status == "200") {
        toast.success(`Successfully added your comment.`);
        reset();

        // Refresh the ticket we are looking at
        const selectedTicketResults = await getSelectedTicketData(selectedTicket.id, dispatch);
        if (selectedTicketResults.status !== 200) { toast.error(`${selectedTicketResults.status} - ${selectedTicketResults.message}`) }

        setIsPending(false)
        return;
      } else {
        setIsPending(false);
        toast.error(`${serverResponse.status} ${serverResponse.message}`);
        return;
      }
    } catch (error) { // will capture if the server is down
      setIsPending(false)
      toast.error(`${error.message} - is the server down?`)
    }
  }




  return (
    <>
     <form onSubmit={handleSubmit(onSubmit)}>
      
            {/* ================= COMMENT ====================== */}
            <div className="mb-3">
              <RichTextField name="comment" control={control} rules={{ required: true }} label="Post Comment" placeholder="Comment text" />
            </div>
            <Buttontabi type='submit' buttonClass={'logo mb-3'} title={!isPending ? "Post Comment" : "Submitting..."} disabled={!isValid} />
          </form>
    </>
  )
}

export default AddTicketComment