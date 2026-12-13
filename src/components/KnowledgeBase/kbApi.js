import urls from "../../util/apiPaths.json";

// Small wrapper around fetch for the knowledge base endpoints.
// The server answers with { status, message, ...payload }, so a request is only
// successful when both the HTTP response and the status in the body are OK.
// Always resolves to { ok, message, data } so callers can toast the message.
export const kbRequest = async (path = '', { method = 'GET', body, signal } = {}) => {
  try {
    const response = await fetch(`${urls.knowledgeBaseAPI}${path}`, {
      method,
      signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      return { ok: false, message: `${response.status}: ${response.statusText}` };
    }

    const data = await response.json();

    if (String(data.status) !== "200") {
      return { ok: false, message: `${data.status} - ${data.message}`, data };
    }

    return { ok: true, message: data.message, data };

  } catch (error) {
    if (error.name === "AbortError") {
      return { ok: false, aborted: true, message: "Request cancelled" };
    }
    return { ok: false, message: `${error.message} - is the server down?` };
  }
};

export const formatDate = (value) => {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

export const authorName = (article) => {
  if (article?.user) {
    return `${article.user.first_name} ${article.user.last_name}`;
  }
  return article?.updated_by || article?.added_by || 'Unknown';
};

// Tags are stored as a comma separated string
export const splitTags = (tags) => (tags || '')
  .split(',')
  .map((tag) => tag.trim())
  .filter(Boolean);
