import CloudBubble from './CloudBubble';

export default function Slide({ slide, index, total }) {
  const src = slide?.image?.dataUrl;
  return (
    <div className="slide">
      <div className="slide-image-wrap">
        {src ? (
          <img
            className="slide-image"
            src={src}
            alt={`Illustration for slide ${index + 1}`}
          />
        ) : (
          <div className="slide-image placeholder">image unavailable</div>
        )}
      </div>
      <CloudBubble>
        <p className="slide-text">{slide.text}</p>
        <p className="slide-pagination" aria-label={`Slide ${index + 1} of ${total}`}>
          {index + 1} / {total}
        </p>
      </CloudBubble>
    </div>
  );
}
