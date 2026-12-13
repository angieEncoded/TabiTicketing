import { useState } from 'react'
import { useDispatch } from 'react-redux';
import { ToastContainer, Flip, toast } from 'react-toastify'
import { authenticationActions } from '../../store/AuthenticationSlice';
import { login } from '../../util/authApi';
import classes from './login.module.css';
import logo from "../../assets/tabiLogo.png"

// TODO - two factor (authenticator app) codes will be added here later

const Login = () => {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const dispatch = useDispatch();

  const loginHandler = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      setErrorMessage('Enter your email and password.');
      return;
    }

    setIsPending(true);
    setErrorMessage('');

    const result = await login(email.trim(), password);

    if (result.ok) {
      dispatch(authenticationActions.loginValid(result.data.user));
      return; // the app swaps this screen out, so no state to reset
    }

    setIsPending(false);
    setPassword('');

    // Wrong credentials and lockouts get shown on the form; anything else is unexpected
    if (result.status === 401 || result.status === 429 || result.status === 400) {
      setErrorMessage(result.message);
    } else {
      toast.error(result.message);
    }
  }

  return (
    <>
      <ToastContainer
        transition={Flip}
        position="top-right"
        autoClose={20000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <div className="container">
        <div className="text-center">
          <img src={logo} alt="TabiTicketing logo" />
        </div>

        <main className={classes.auth}>
          <section>
            <form onSubmit={loginHandler} noValidate>
              <div className={classes.control}>
                <label htmlFor='email'>Email</label>
                <input type='email' id='email' autoComplete='username' autoFocus
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={isPending} />
              </div>
              <div className={classes.control}>
                <label htmlFor='password'>Password</label>
                <input type='password' id='password' autoComplete='current-password'
                  value={password} onChange={(e) => setPassword(e.target.value)} disabled={isPending} />
              </div>

              {errorMessage &&
                <div className="alert alert-danger py-2 mx-auto mt-3 mb-2" role="alert" style={{ width: '20rem' }}>
                  {errorMessage}
                </div>
              }

              <button type='submit' className='btn btn-tabi-logo mt-2' disabled={isPending}>
                {isPending ? 'Logging in...' : 'Log in!'}
              </button>
            </form>
          </section>
        </main>
      </div>
    </>
  )
}

export default Login
