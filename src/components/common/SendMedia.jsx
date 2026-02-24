import { useState, useEffect, useRef } from "react";
import * as galleryServices from "../../commonServices/galleryService"; 
import Loader from "./Loader";
import UseImageLoad from "./UseImageLoad";

const SendMedia = ({
  setOpen,
  onSubmit,
  successButtonText = "Insert",
  assignedMedia = [],
  deletedMediaProps,
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(assignedMedia);
  const [deletedMedia, setDeletedMedia] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (deletedMediaProps) deletedMediaProps(deletedMedia);
  }, [deletedMedia, deletedMediaProps]);

  const fetchData = async (pageNum = 1) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await galleryServices.List({ limit: pageNum * 20 });
      if (res.success && res.data?.list) {
        const newMedia = res.data.list;
        if (pageNum === 1) {
          setData(newMedia);
        } else {
          setData(prev => [...prev, ...newMedia]);
        }
        setHasMore(newMedia.length === 20);
      }
    } catch (err) {
      console.error("Failed to load media");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, []);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 100 && !loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchData(nextPage);
    }
  };

  const handleMediaSelection = (checked, filePath) => {
    if (checked) {
      setSelectedMedia(prev => [...prev, filePath]);
      setDeletedMedia(prev => prev.filter(item => item !== filePath));
    } else {
      setSelectedMedia(prev => prev.filter(item => item !== filePath));
      if (assignedMedia.includes(filePath)) {
        setDeletedMedia(prev => [...prev, filePath]);
      }
    }
  };

  const isSelected = (filePath) => selectedMedia.includes(filePath);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
            Select Media ({selectedMedia.length} selected)
          </h3>
          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Gallery Grid */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4"
        >
          {data.map((item, index) => (
            <div
              key={index}
              className={`relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                isSelected(item.filePath)
                  ? "border-brand-500 shadow-lg"
                  : "border-gray-200 dark:border-gray-700 hover:border-brand-300"
              }`}
              onClick={() => handleMediaSelection(!isSelected(item.filePath), item.filePath)}
            >
              <UseImageLoad item={item} index={index} />
              {isSelected(item.filePath) && (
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

        {/* Footer */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {selectedMedia.length > 0 && (
              <>
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Selected {selectedMedia.length} {selectedMedia.length > 1 ? "items" : "item"}
                </span>
              </>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setSelectedMedia([]);
                setOpen(false);
              }}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSubmit(selectedMedia);
                setOpen(false);
              }}
              disabled={selectedMedia.length === 0}
              className="px-5 py-2.5 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {successButtonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendMedia;