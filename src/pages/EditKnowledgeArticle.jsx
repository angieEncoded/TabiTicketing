import React from 'react'
import { useParams } from 'react-router-dom'
import KBArticleForm from '../components/KnowledgeBase/KBArticleForm'

// Used for both /knowledge-base/new (no id) and /knowledge-base/:id/edit
const EditKnowledgeArticle = () => {
  const { id } = useParams();

  return (
    <KBArticleForm articleId={id} />
  )
}

export default EditKnowledgeArticle
