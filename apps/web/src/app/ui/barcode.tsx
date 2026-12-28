/** Width of each bar, then of the space after it. */
const BARS = [2, 3, 2, 4, 5, 3, 2, 2, 2, 2, 5, 4, 3, 2, 2, 4, 3, 3, 2, 2, 3, 2, 2, 4, 3, 3, 2, 2, 3, 3, 3, 2, 3, 4, 5, 4, 2, 2, 2, 3, 3, 2, 3, 2, 3, 4, 3, 4, 2, 3, 5];
const WIDTH = BARS.reduce((total, width) => total + width, 0);

/** Drawing only: it does not hold anything to scan. */
export default function Barcode({ className = "h-14" }: { className?: string }) {
  let x = 0;
  return (
    <svg className={className} viewBox={`0 0 ${WIDTH} 60`} preserveAspectRatio="none" width={WIDTH} fill="currentColor" aria-hidden="true">
      {BARS.map((width, index) => {
        const start = x;
        x += width;
        return index % 2 === 0 && <rect key={index} x={start} width={width} height="60" />;
      })}
    </svg>
  );
}
