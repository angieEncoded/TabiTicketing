import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from 'react-bootstrap/Modal';
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import LoadingSmall from '../LoadingScreens/LoadingSmall';
import ErrorAlert from '../ErrorAlert/ErrorAlert';
import KBEditor from './KBEditor';
import { kbRequest, formatDate, authorName, splitTags } from './kbApi';
import classes from './kb.module.css';
import CanEdit from '../Display/CanEdit'

const KBArticleView = ({ articleId }) => {

  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [isPending, setIsPending] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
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


  const deleteArticle = async () => {
    setIsDeleting(true);
    const result = await kbRequest(`/${articleId}`, { method: 'DELETE' });
    setIsDeleting(false);

    if (!result.ok) {
      // !!! TODO - logging here
      toast.error(result.message);
      return;
    }

    toast.success(`Deleted "${article.title}".`);
    navigate('/knowledge-base');
  };


  if (isPending) {
    return <LoadingSmall />;
  }

  if (errorMessage) {
    return (
      <div className="contain-large-forms mx-auto">
        <ErrorAlert error={errorMessage} />
        <div className="text-center">
          <Buttontabi type="button" buttonClass="secondary" title="Back to Knowledge Base" onClick={() => navigate('/knowledge-base')} />
        </div>
      </div>
    );
  }

  const tags = splitTags(article.tags);

  return (
    <div className="contain-large-forms mx-auto">

      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <Buttontabi type="button" buttonClass="secondary" title={<><i className="las la-arrow-left"></i> Back</>}
          onClick={() => navigate('/knowledge-base')} />
        <CanEdit>
          <div className="ms-auto d-flex gap-1">
            <Buttontabi type="button" buttonClass="logo" title={<><i className="las la-edit"></i> Edit</>}
              onClick={() => navigate(`/knowledge-base/${article.id}/edit`)} />
            <Buttontabi type="button" buttonClass="warning" title={<><i className="las la-trash"></i> Delete</>}
              onClick={() => setShowDeleteModal(true)} />
          </div>
        </CanEdit>
      </div>

      <article className="form-background">
        <div className="bg-body rounded p-3 p-md-4">

          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
            <h2 className="noticaText text-tabi-logo mb-1">{article.title}</h2>
            {article.category && <span className={`badge ${classes.categoryBadge}`}>{article.category}</span>}
          </div>

          <p className="text-muted small mb-2">
            Written by {article.added_by} on {formatDate(article.createdAt)}
            {article.updatedAt !== article.createdAt && <> &middot; Updated {formatDate(article.updatedAt)} by {authorName(article)}</>}
          </p>

          {tags.length > 0 &&
            <div className="d-flex flex-wrap gap-1 mb-3">
              {tags.map((tag) => <span key={tag} className={`badge ${classes.tagBadge}`}>{tag}</span>)}
            </div>
          }

          {article.summary && <p className="lead fs-6 fst-italic border-start border-3 ps-3">{article.summary}</p>}

          <hr />

          {article.content
            ? <KBEditor key={`${article.id}-${article.updatedAt}`} initialContent={article.content} editable={false} />
            : <p className="tabi-text-light">This article has no content yet.</p>
          }
        </div>
      </article>

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="noticaText">Delete article?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          "{article.title}" will be removed from the knowledge base.
        </Modal.Body>
        <Modal.Footer>
          <Buttontabi type="button" buttonClass="secondary" title="Cancel" onClick={() => setShowDeleteModal(false)} />
          <Buttontabi type="button" buttonClass="warning" title={isDeleting ? 'Deleting...' : 'Delete'}
            disabled={isDeleting} onClick={deleteArticle} />
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default KBArticleView;
