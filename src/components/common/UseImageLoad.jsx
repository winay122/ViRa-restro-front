
const UseImageLoad = ({ item, index }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const filePath = item.filePath;
  const fileNameArr = filePath.split('.');
  const fileExt = fileNameArr[fileNameArr.length - 1]?.toLowerCase();

  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];

  // If it's an image
  if (imageExts.includes(fileExt)) {
    return (
      <div className={`relative overflow-hidden rounded-lg ${loaded ? "imageloaded" : ""}`}>
        <img
          src={filePath}
          alt={`Media ${index}`}
          className="w-full h-32 object-cover transition-opacity duration-300"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          loading="lazy"
        />
        {!loaded && !error && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse flex items-center justify-center">
            <span className="text-gray-400 text-xs">Loading...</span>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        )}
      </div>
    );
  }

  // Non-image files - show appropriate icon
  const getFileIcon = () => {
    if (fileExt === "pdf") return "description"; // Material icon
    if (["zip", "tar", "rar"].includes(fileExt)) return "folder_zip";
    if (fileExt === "docx") return "description";
    if (["xls", "xlsx", "csv"].includes(fileExt)) return "table_chart";
    if (["mp3", "wav"].includes(fileExt)) return "audio_file";
    if (["mp4", "mov", "avi"].includes(fileExt)) return "video_file";
    return "insert_drive_file";
  };

  return (
    <div className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-700">
      <span className="material-icons text-5xl text-gray-400 dark:text-gray-500">
        {getFileIcon()}
      </span>
    </div>
  );
};

export default UseImageLoad;