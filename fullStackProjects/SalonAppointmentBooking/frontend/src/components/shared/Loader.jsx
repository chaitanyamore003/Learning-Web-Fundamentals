const SIZES = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
};

export default function Loader({ size = "md", fullScreen = false }) {
  const spinner = (
    <div
      role="status"
      aria-label="Loading"
      className={`${SIZES[size]} rounded-full border-line border-t-brand animate-spin`}
    />
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-8">{spinner}</div>;
}
