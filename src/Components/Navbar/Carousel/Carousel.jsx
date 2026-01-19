import React, { useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./Carousel.css";

function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: "/cart.jpg",
      title: "Shop Till You Drop",
      subtitle: "Discover amazing products",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      cta: "SHOP NOW"
    },
    {
      id: 2,
      image: "/couple.jpg",
      title: "Your Perfect Lifestyle",
      subtitle: "Find everything you need",
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      cta: "EXPLORE"
    }
  ];

  const settings = {
    className: "carousel-slider",
    dots: true,
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    autoplay: true,
    speed: 800,
    autoplaySpeed: 5000,
    fade: true,
    beforeChange: (current, next) => setCurrentSlide(next),
    customPaging: (i) => (
      <div className="carousel-dot" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <span></span>
      </div>
    ),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          autoplaySpeed: 4000
        }
      },
      {
        breakpoint: 768,
        settings: {
          autoplaySpeed: 4000
        }
      },
      {
        breakpoint: 480,
        settings: {
          autoplaySpeed: 3000
        }
      }
    ]
  };

  return (
    <div className="carousel-wrapper">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="carousel-slide">
            <div className="carousel-content">
              {/* Background Image with Overlay */}
              <div
                className="carousel-background"
                style={{
                  backgroundImage: `url(${slide.image})`,
                }}
              >
                <div className="carousel-overlay"></div>
              </div>

              {/* Content */}
              <div className="carousel-text-content">
                <div className="carousel-text-inner">
                  <h2 className="carousel-title">{slide.title}</h2>
                  <p className="carousel-subtitle">{slide.subtitle}</p>
                  <button className="carousel-cta-btn">{slide.cta}</button>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="carousel-decorative">
                <div className="carousel-circle circle-1"></div>
                <div className="carousel-circle circle-2"></div>
                <div className="carousel-circle circle-3"></div>
              </div>
            </div>
          </div>
        ))}
      </Slider>

      {/* Slide Counter */}
      <div className="carousel-counter">
        {String(currentSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
      </div>
    </div>
  );
}

export default Carousel;
