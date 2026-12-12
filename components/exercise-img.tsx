import { imgUrl } from "@/lib/exercises";

/** Start and end frame of a movement, crossfading. One frame when that is all there is. */
export function ExerciseImg({ img, className = "" }: { img: string[]; className?: string }) {
  if (!img.length) return <span className={`block bg-surface-2 ${className}`} />;
  return (
    <span className={`relative block overflow-hidden bg-surface-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgUrl(img[0])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      {img[1] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgUrl(img[1])} alt="" loading="lazy" className="demo-b absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}
