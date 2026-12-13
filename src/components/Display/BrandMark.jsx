import logo from '../../assets/tabiLogo.png'
import { APP_NAME, useBranding } from '../../util/branding'

// The big mark on the sign in and home pages: the company's logo, or its name until it has one
const BrandMark = () => {
  const { logoUrl, companyName } = useBranding();

  // our own picture has our name written on it, so it only shows when neither is set
  if (!logoUrl && companyName) return <p className="display-5 baskerville-font my-4">{companyName}</p>;

  return <img src={logoUrl || logo} alt={`${companyName || (logoUrl ? 'Company' : APP_NAME)} logo`} style={{ maxWidth: '100%', maxHeight: '14rem' }} />;
};

export default BrandMark;
