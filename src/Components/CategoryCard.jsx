import Card from 'react-bootstrap/Card';
import { memo } from 'react';
import './CategoryCard.css';

function CategoryCard({ fileName, categoryName }) {
  return (
    <div className='category-card-wrapper'>
      <Card className='category-card text-white'>
        <Card.Img 
          src={`public/${fileName}`} 
          alt={`${categoryName} category`} 
          height={'200'}
          loading="lazy"
          className='category-image'
        />
        <Card.ImgOverlay className='category-overlay'>
          <div className='category-content'>
            <Card.Title className='category-title'>
              {categoryName}
            </Card.Title>
            <p className='category-subtitle'>Shop Now</p>
          </div>
        </Card.ImgOverlay>
      </Card>
    </div>
  );
}

export default memo(CategoryCard);