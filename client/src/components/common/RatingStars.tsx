import React from 'react';

interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  size?: string;
  showScore?: boolean;
  reviewsCount?: number;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  maxStars = 5,
  size = 'text-[16px]',
  showScore = false,
  reviewsCount,
}) => {
  const rounded = Math.round(rating);

  return (
    <div className="flex items-center gap-1">
      <div className="flex text-secondary-container">
        {Array.from({ length: maxStars }).map((_, i) => (
          <span
            key={i}
            className={`material-symbols-outlined ${size}`}
            style={{
              fontVariationSettings: i < rounded ? "'FILL' 1, 'wght' 600" : "'FILL' 0, 'wght' 400",
            }}
          >
            star
          </span>
        ))}
      </div>
      {showScore && <span className="font-label-md text-label-md text-on-surface ml-1">{rating.toFixed(1)}</span>}
      {reviewsCount !== undefined && (
        <span className="font-caption text-caption text-on-surface-variant">({reviewsCount} reviews)</span>
      )}
    </div>
  );
};
