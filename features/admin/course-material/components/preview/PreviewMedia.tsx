export function ImagePreview({ src }: { src?: string }) {
  if (!src) {
    return (
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-neutral3">Gambar</span>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <img src={src} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
    </div>
  );
}

export function VideoPreview({ src }: { src?: string }) {
  const isYoutube = src?.includes("youtube.com") || src?.includes("youtu.be");
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: "720px" }}>
        {src ? (
          isYoutube ? (
            <iframe
              src={src.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
              className="w-full aspect-video"
              style={{ borderRadius: "8px" }}
              allowFullScreen
            />
          ) : (
            <video src={src} controls className="w-full aspect-video rounded-lg" />
          )
        ) : (
          <div className="h-40 flex items-center justify-center bg-neutral5 rounded-lg">
            <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

export function FileUploadPreview() {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
      <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-sm text-neutral3">Upload file</p>
    </div>
  );
}
