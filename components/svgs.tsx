interface SVGProps {
  width?: number;
  height?: number;
}

export function FlightClassSVG({ width = 16, height = 17 }: SVGProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5.65381 12.5007H11.9808C12.7274 12.5007 13.3327 11.9058 13.3327 11.1721C13.3327 10.1673 11.9808 9.84338 11.9808 9.84338C11.9808 9.84338 9.52228 8.89825 6.66601 9.83398C6.66601 9.83398 6.57334 6.41581 5.13925 2.61443C4.8563 1.86442 3.93347 1.60835 3.25627 2.05205C2.80939 2.34485 2.58648 2.87376 2.69181 3.39135L4.32819 11.4326C4.45457 12.0537 5.00939 12.5007 5.65381 12.5007Z"
        stroke="#333333"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6673 12.5L8.66732 15.1667M8.66732 15.1667H5.33398M8.66732 15.1667H12.0007"
        stroke="#333333"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
