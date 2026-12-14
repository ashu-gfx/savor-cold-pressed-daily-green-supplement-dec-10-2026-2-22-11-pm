import React from 'react';
import { X } from 'lucide-react';
import { JournalArticle } from '../data/savorData';
import { PackagingArticleArtwork, SunriseHabitArtwork } from './EditorialVisuals';
import { SafeImage } from './SafeImage';

interface ArticleModalProps {
  article: JournalArticle | null;
  onClose: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ article, onClose }) => {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[24px] bg-white text-[#151715] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-72 overflow-hidden bg-[#EBEAE6]">
          {article.imageSrc ? (
            <SafeImage
              src={article.imageSrc}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          ) : article.visualVariant === 'packaging' ? (
            <PackagingArticleArtwork />
          ) : (
            <SunriseHabitArtwork />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#151715] flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs text-[#5F645E]">
            <span className="font-medium text-[#151715]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-medium leading-tight tracking-tight">
            {article.title}
          </h2>

          <p className="text-base text-[#151715]/85 font-medium leading-relaxed">
            {article.excerpt}
          </p>

          <div className="space-y-4 pt-2 border-t border-[#151715]/10">
            {article.body.map((paragraph, index) => (
              <p key={index} className="text-sm sm:text-[15px] text-[#4E534D] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
