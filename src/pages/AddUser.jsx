import React from 'react'
import { useSelector } from 'react-redux'
import UserForm from '../components/Forms/UserForm'
import ErrorAlert from '../components/ErrorAlert/ErrorAlert'


const AddUser = () => {
  const user = useSelector(store => store.auth.user)

  // The server enforces this too; this just avoids showing a form that can't be saved
  if (user?.role !== 'SYSADMIN') {
    return <ErrorAlert error="Only System Administrators can add users." />
  }

  return (
    <UserForm />
  )
}

export default AddUser