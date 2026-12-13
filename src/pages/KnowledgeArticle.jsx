import React from 'react'
import { useParams } from 'react-router-dom'
import KBArticleView from '../components/KnowledgeBase/KBArticleView'

const KnowledgeArticle = () => {
  const { id } = useParams();

  return (
    <KBArticleView articleId={id} />
  )
}

export default KnowledgeArticle
