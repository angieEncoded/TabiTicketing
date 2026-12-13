import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Buttontabi from '../Button/Buttontabi';
import LoadingSmall from '../LoadingScreens/LoadingSmall';
import ErrorAlert from '../ErrorAlert/ErrorAlert';
import { kbRequest, formatDate, authorName, splitTags } from './kbApi';
import classes from './kb.module.css';
import CanEdit from '../Display/CanEdit'

const SEARCH_DELAY_MS = 300;

const KBArticleList = () => {

  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [isPending, setIsPending] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Wait for the user to stop typing before searching
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Categories for the filter dropdown
  useEffect(() => {
    const abortControl = new AbortController();
    kbRequest('/categories', { signal: abortControl.signal }).then((result) => {
      if (result.ok) {
        setCategories(result.data.categories);
      }
    });
    return () => abortControl.abort();
  }, []);

  // Articles, re-fetched whenever the search or category changes
  useEffect(() => {
    const abortControl = new AbortController();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    const query = params.toString();

    setIsPending(true);
    kbRequest(query ? `?${query}` : '', { signal: abortControl.signal }).then((result) => {
      if (result.aborted) {
        return;
      }
      if (result.ok) {
        setArticles(result.data.articles);
        setErrorMessage('');
      } else {
        setErrorMessage(result.message);
      }
      setIsPending(false);
    });

    return () => abortControl.abort();
  }, [search, category]);

  const isFiltered = search || category;

  return (
    <div className="contain-large-forms mx-auto">

      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <h3 className="noticaText text-tabi-logo mb-0 me-auto">Knowledge Base</h3>
        <CanEdit>
          <Buttontabi type="button" buttonClass="logo" title={<><i className="las la-plus"></i> New Article</>}
            onClick={() => navigate('/knowledge-base/new')} />
        </CanEdit>
      </div>

      <div className="form-background mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <input type="search" className="form-control" placeholder="Search titles, tags and article text..."
              aria-label="Search articles" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <div className="col-md-4">
            <select className="form-select" aria-label="Filter by category" value={category}
              onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {isPending && <LoadingSmall />}
      {!isPending && errorMessage && <ErrorAlert error={errorMessage} />}

      {!isPending && !errorMessage && articles.length < 1 &&
        <div className="text-center my-5">
          <h5 className="noticaText tabi-text-light">
            {isFiltered ? 'No articles match your search.' : 'There are no articles yet.'}
          </h5>
          {!isFiltered &&
            <CanEdit>
              <Buttontabi type="button" buttonClass="logo" extras="mt-2" title="Write the first one"
                onClick={() => navigate('/knowledge-base/new')} />
            </CanEdit>
          }
        </div>
      }

      {!isPending && !errorMessage && articles.length > 0 &&
        <>
          <p className="text-muted small mb-2">{articles.length} article{articles.length === 1 ? '' : 's'}</p>
          <div className="list-group">
            {articles.map((article) => (
              <button type="button" key={article.id}
                className={`list-group-item list-group-item-action ${classes.articleItem}`}
                onClick={() => navigate(`/knowledge-base/${article.id}`)}>

                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                  <h5 className="mb-1 noticaText">{article.title}</h5>
                  {article.category && <span className={`badge ${classes.categoryBadge}`}>{article.category}</span>}
                </div>

                {article.summary && <p className={`mb-1 ${classes.articleSummary}`}>{article.summary}</p>}

                <div className="d-flex flex-wrap align-items-center gap-1">
                  {splitTags(article.tags).map((tag) => (
                    <span key={tag} className={`badge ${classes.tagBadge}`}>{tag}</span>
                  ))}
                  <small className="text-muted ms-auto">
                    Updated {formatDate(article.updatedAt)} by {authorName(article)}
                  </small>
                </div>
              </button>
            ))}
          </div>
        </>
      }
    </div>
  );
};

export default KBArticleList;
