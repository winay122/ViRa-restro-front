const Loader = () => (
  <div className="col-span-full flex items-center justify-center py-8">
    <div className="flex space-x-2">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-3 h-3 bg-brand-500 rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  </div>
);

export default Loader;