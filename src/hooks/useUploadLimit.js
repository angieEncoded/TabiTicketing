import { useEffect, useState } from "react";
import urls from "../util/apiPaths.json";

// The server's upload size limit (set under Settings, or in backend/.env), fetched once and shared by
// every upload form. Until it arrives the default is assumed; the server checks again anyway.
const DEFAULT_MAX_MB = 25;
let cachedRequest = null;

const fetchUploadMaxMb = () => {
    if (!cachedRequest) {
        cachedRequest = fetch(urls.settingsAPI)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => (data && Number(data.uploadMaxMb) > 0 ? Number(data.uploadMaxMb) : DEFAULT_MAX_MB))
            .catch(() => {
                cachedRequest = null; // try again next time a form opens
                return DEFAULT_MAX_MB;
            });
    }
    return cachedRequest;
};

// after it has been changed under Settings
export const resetUploadLimit = () => { cachedRequest = null; };

const useUploadLimit = () => {
    const [maxMb, setMaxMb] = useState(DEFAULT_MAX_MB);

    useEffect(() => {
        let active = true;
        fetchUploadMaxMb().then((mb) => { if (active) setMaxMb(mb); });
        return () => { active = false; };
    }, []);

    // For react-hook-form: rule that rejects a chosen file over the limit
    const validateFileSize = (files) =>
        !files || !files[0] || files[0].size <= maxMb * 1024 * 1024 || `That file is larger than the ${maxMb} MB upload limit.`;

    return { maxMb, validateFileSize };
};

// A message for an upload the server or the reverse proxy refused outright
export const uploadHttpErrorMessage = (response, maxMb) =>
    response.status === 413
        ? `That file is too large for the server (limit ${maxMb} MB). If the limit was raised, the reverse proxy's limit may need raising too.`
        : `${response.status}: ${response.statusText}`;

export default useUploadLimit;
