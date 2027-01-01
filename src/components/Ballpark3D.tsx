import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ballparks3dMap } from '../data/ballparks';
import { getBallparkPicture, getViewerUrl, has3DViews } from '../lib/ballpark3d';

interface Props {
  page: string;
  name: string;
}

/** Picture first. The model loads only after a click, and "Back to the picture" removes it again. */
export function Ballpark3D(props: Props) {
  // the key closes the viewer when the page changes to another ballpark
  return <Ballpark key={props.page} {...props} />;
}

function Ballpark({ page, name }: Props) {
  const park = ballparks3dMap.get(page);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  const show = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      back.current?.focus({ preventScroll: true });
      // the viewer is taller than the picture: bring its row of buttons at the bottom onto the screen
      box.current?.scrollIntoView({ block: 'end' });
    } else if (wasOpen.current) show.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [full]);

  if (!park) return null;
  const picture = getBallparkPicture(park.folder);

  return (
    <section className="section-block" aria-labelledby="ballpark-3d">
      <div className="section-head">
        <div>
          <p className="eyebrow">Ballpark in 3D</p>
          <h2 id="ballpark-3d">Look around {name}</h2>
        </div>
        <Link to="/ballparks/">All ballparks in 3D &rarr;</Link>
      </div>
      <div ref={box} className={`park3d${open ? ' is-open' : ''}${full ? ' is-full' : ''}`}>
        {open ? (
          <>
            <div className="park3d-tools">
              <button
                ref={back}
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setFull(false);
                  setOpen(false);
                }}
              >
                Back to the picture
              </button>
              <button type="button" className="btn-secondary" aria-pressed={full} onClick={() => setFull(!full)}>
                {full ? 'Smaller' : 'Full screen'}
              </button>
            </div>
            <iframe src={getViewerUrl(park.folder)} title={`${name} in 3D`} />
          </>
        ) : (
          <>
            <img
              src={picture.src}
              srcSet={`${picture.small} 640w, ${picture.src} 1280w`}
              sizes="(max-width: 1260px) 100vw, 1220px"
              alt={`3D illustration of ${name} and the streets around it`}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
            />
            {has3DViews && (
              <button ref={show} type="button" className="btn-primary park3d-show" onClick={() => setOpen(true)}>
                Show in 3D
              </button>
            )}
          </>
        )}
      </div>
      <p className="park3d-note muted">
        {has3DViews && (
          <>
            Turn and zoom the model, switch to a night game, fill the seats
            {park.sections > 0 ? `, or pick one of ${park.sections} sections on the seating chart to see its view` : ''}.
            Loads about {Math.round(park.megabytes)} MB.{' '}
          </>
        )}
        Building outlines &copy; OpenStreetMap contributors. An illustration, not an official model.
      </p>
    </section>
  );
}
