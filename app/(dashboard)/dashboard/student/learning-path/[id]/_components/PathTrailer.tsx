interface PathTrailerProps {
  urlTrailer: string | null | undefined;
}

const PlayIcon = () => (
  <svg
    width="48"
    height="34"
    viewBox="0 0 48 34"
    fill="none"
    className="text-white/40"
  >
    <rect x="1" y="1" width="46" height="32" rx="8" stroke="currentColor" strokeWidth="1.5" />
    <path d="M19 11.5L31 17L19 22.5V11.5Z" fill="currentColor" />
  </svg>
);

const getEmbedUrl = (url: string): string => {
  return url
    .replace("watch?v=", "embed/")
    .replace("youtu.be/", "www.youtube.com/embed/");
};

const PathTrailer = ({ urlTrailer }: PathTrailerProps) => {
  return (
    <div className="bg-black rounded-xl overflow-hidden aspect-video  flex flex-col items-center justify-center">
      {urlTrailer ? (
        <iframe
          src={getEmbedUrl(urlTrailer)}
          title="Trailer"
          frameBorder={0}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      ) : (
        <>
          <PlayIcon />
          <span className="text-xs font-medium text-white/40 mt-2">
            Trailer belum tersedia
          </span>
        </>
      )}
    </div>
  );
};

export default PathTrailer;
