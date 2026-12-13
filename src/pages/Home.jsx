import React from 'react'
import BrandMark from "../components/Display/BrandMark"
import { APP_NAME, useBranding } from "../util/branding"

const Home = () => {
  const { companyName } = useBranding();
  return (
    <>
    
            <div className="container">
                    <h2 className="text-center baskerville-font mb-3">Welcome to {companyName || APP_NAME}!</h2>
                    {!companyName && <h5 className="text-center baskerville-font mb-5">A Lightweight help desk ticketing solution.</h5>}

              <div className="text-center">
                <BrandMark />
              </div>
              </div>
    
    </>
  )
}

export default Home