import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useBlocker } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Modal from 'react-bootstrap/Modal';
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import LoadingSmall from '../LoadingScreens/LoadingSmall';
import ErrorAlert from '../ErrorAlert/ErrorAlert';
import KBEditor from './KBEditor';
import { kbRequest, splitTags } from './kbApi';


// The form itself. Rendered once any existing article has loaded so the
// form and editor can start with its values.
const KBArticleFormBody = ({ article, categories }) => {

  const navigate = useNavigate();
  const isNew = !article;

  // Kept in a ref so typing in the editor does not re-render the whole form
  const contentRef = useRef({ content: article?.content || '', content_text: article?.content_text || '' });
  const [contentDirty, setContentDirty] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const skipBlockerRef = useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      title: article?.title || '',
      category: article?.category || '',
      tags: article?.tags || '',
      summary: article?.summary || '',
    },
  });

  // Ask before leaving the page with unsaved changes
  const hasUnsavedChanges = isDirty || contentDirty;
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    hasUnsavedChanges && !skipBlockerRef.current && currentLocation.pathname !== nextLocation.pathname
  );

  const handleContentChange = (content, plainText) => {
    contentRef.current = { content, content_text: plainText };
    setContentDirty(true);
  };

  const onSubmit = async (formData) => {

    setIsPending(true);

    // !!!TODO - update with logged in user
    const formPost = {
      title: formData.title.trim(),
      category: formData.category.trim(),
      tags: splitTags(formData.tags).join(', '),
      summary: formData.summary.trim(),
      ...contentRef.current,
      updated_by: 'SYSTEM',
      ...(isNew && { added_by: 'SYSTEM' }),
    };

    const result = await kbRequest(isNew ? '' : `/${article.id}`, {
      method: isNew ? 'POST' : 'PUT',
      body: formPost,
    });

    if (!result.ok) {
      // !!! TODO - logging here
      setIsPending(false);
      toast.error(result.message);
      return;
    }

    toast.success(isNew ? 'Article saved.' : 'Article updated.');
    skipBlockerRef.current = true;
    navigate(`/knowledge-base/${result.data.article.id}`);
  };

  const cancel = () => {
    navigate(isNew ? '/knowledge-base' : `/knowledge-base/${article.id}`);
  };

  return (
    <div className="contain-large-forms mx-auto">

      <h3 className="noticaText text-tabi-logo mb-3">{isNew ? 'New Article' : 'Edit Article'}</h3>

      <form className="form-background" onSubmit={handleSubmit(onSubmit)} noValidate>

        {/* ================= TITLE ====================== */}
        <div className="mb-3">
          <label htmlFor="kb-title" className="form-label">Title</label>
          <input id="kb-title" type="text" maxLength={255}
            {...register('title', {
              required: 'A title is required.',
              validate: (value) => value.trim().length > 0 || 'A title is required.',
            })}
            className={errors.title ? 'form-control is-invalid' : 'form-control'}
            placeholder="e.g. Resetting a user's VPN profile" />
          {errors.title && <div className="invalid-feedback">{errors.title.message}</div>}
        </div>

        <div className="row g-3 mb-3">
          {/* ================= CATEGORY ====================== */}
          <div className="col-md-5">
            <label htmlFor="kb-category" className="form-label">Category</label>
            <input id="kb-category" type="text" maxLength={255} list="kb-category-options"
              {...register('category')} className="form-control" placeholder="e.g. Networking" />
            <datalist id="kb-category-options">
              {categories.map((name) => <option key={name} value={name} />)}
            </datalist>
          </div>

          {/* ================= TAGS ====================== */}
          <div className="col-md-7">
            <label htmlFor="kb-tags" className="form-label">Tags</label>
            <input id="kb-tags" type="text" maxLength={255}
              {...register('tags')} className="form-control" placeholder="Comma separated, e.g. vpn, remote, windows" />
          </div>
        </div>

        {/* ================= SUMMARY ====================== */}
        <div className="mb-3">
          <label htmlFor="kb-summary" className="form-label">Summary</label>
          <textarea id="kb-summary" rows="2" {...register('summary')} className="form-control"
            placeholder="A sentence or two shown in the article list" />
        </div>

        {/* ================= CONTENT ====================== */}
        <div className="mb-3">
          <span className="form-label d-block">Article</span>
          <KBEditor initialContent={article?.content} onChange={handleContentChange} />
        </div>

        <div className="d-flex justify-content-end gap-1">
          <Buttontabi type="button" buttonClass="secondary" title="Cancel" onClick={cancel} />
          <Buttontabi type="submit" buttonClass="logo" title={isPending ? 'Saving...' : 'Save Article'} disabled={isPending} />
        </div>
      </form>

      <Modal show={blocker.state === 'blocked'} onHide={() => blocker.reset?.()} centered>
        <Modal.Header closeButton>
          <Modal.Title className="noticaText">Discard changes?</Modal.Title>
        </Modal.Header>
        <Modal.Body>You have unsaved changes to this article.</Modal.Body>
        <Modal.Footer>
          <Buttontabi type="button" buttonClass="secondary" title="Keep Editing" onClick={() => blocker.reset?.()} />
          <Buttontabi type="button" buttonClass="warning" title="Discard" onClick={() => blocker.proceed?.()} />
        </Modal.Footer>
      </Modal>
    </div>
  );
};


// Loads the article being edited (if any) and the category suggestions, then shows the form.
// Leave articleId out to write a new article.
const KBArticleForm = ({ articleId }) => {

  const [article, setArticle] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isPending, setIsPending] = useState(Boolean(articleId));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const abortControl = new AbortController();
    kbRequest('/categories', { signal: abortControl.signal }).then((result) => {
      if (result.ok) {
        setCategories(result.data.categories);
      }
    });
    return () => abortControl.abort();
  }, []);

  useEffect(() => {
    if (!articleId) {
      setArticle(null);
      setIsPending(false);
      return;
    }

    const abortControl = new AbortController();
    setIsPending(true);
    kbRequest(`/${articleId}`, { signal: abortControl.signal }).then((result) => {
      if (result.aborted) {
        return;
      }
      if (result.ok) {
        setArticle(result.data.article);
        setErrorMessage('');
      } else {
        setErrorMessage(result.message);
      }
      setIsPending(false);
    });

    return () => abortControl.abort();
  }, [articleId]);

  if (isPending) {
    return <LoadingSmall />;
  }

  if (errorMessage) {
    return <ErrorAlert error={errorMessage} />;
  }

  return <KBArticleFormBody key={articleId || 'new'} article={article} categories={categories} />;
};

export default KBArticleForm;
