import { useState, useEffect } from "react";
import * as galleryServices from "../../commonServices/galleryService";
import Loader from "./Loader";

const MediaGalleryModal = ({ isOpen, onClose, onInsert }) => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (isOpen) {
      loadMedia(1);
    }
  }, [isOpen]);

  const loadMedia = async (pageNum) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await galleryServices.List({ page: pageNum, limit: 20 });
      if (res.success) {
        const newMedia = res.data.list || [];
        if (pageNum === 1) {
          setMedia(newMedia);
        } else {
          setMedia(prev => [...prev, ...newMedia]);
        }
        setHasMore(newMedia.length === 20);
        setPage(pageNum + 1);
      }
    } catch (err) {
      console.error("Failed to load media");
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 100 && !loading && hasMore) {
      loadMedia(page);
    }
  };

  const toggleSelect = (item) => {
    setSelected(prev => 
      prev.includes(item.filePath)
        ? prev.filter(p => p !== item.filePath)
        : [...prev, item.filePath]
    );
  };

  const handleInsert = () => {
    const selectedMedia = media.filter(m => selected.includes(m.filePath));
    onInsert(selectedMedia.map(m => m.filePath));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Select Media ({selected.length} selected)
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto p-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4"
          onScroll={handleScroll}
        >
          {media.map((item, idx) => (
            <div
              key={idx}
              className={`relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                selected.includes(item.filePath)
                  ? "border-brand-500 shadow-lg"
                  : "border-gray-200 dark:border-gray-700 hover:border-brand-300"
              }`}
              onClick={() => toggleSelect(item)}
            >
              <img
                src={item.filePath}
                alt="Media"
                className="w-full h-32 object-cover"
                onError={(e) => {
                  e.target.src = "/images/placeholder.png"; // fallback
                  e.target.className += " flex items-center justify-center bg-gray-100";
                  e.target.innerHTML = `<span class="text-gray-400 text-xs">File</span>`;
                }}
              />
              {selected.includes(item.filePath) && (
                <div className="absolute inset-0 bg-brand-500/70 flex items-center justify-center">
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          ))}
          {loading && <Loader />}
        </div>

        <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={selected.length === 0}
            className="px-5 py-2.5 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Insert Selected ({selected.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaGalleryModal;