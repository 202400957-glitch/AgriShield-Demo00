import React from "react";

interface CountryPathProps {
  id: string;
  pathData: string;
  name: string;
  color: string;
  isActive: boolean;
  isSelected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export const CountryPath: React.FC<CountryPathProps> = React.memo(({
  id,
  pathData,
  name,
  color,
  isActive,
  isSelected,
  onClick,
  onMouseEnter,
  onMouseLeave
}) => {
  // Determine stroke styles
  const strokeColor = isSelected ? "#FFFFFF" : "rgba(255, 255, 255, 0.15)";
  const strokeWidth = isSelected ? 40 : 15;
  const zIndexClass = isSelected ? "z-10" : "z-0";

  return (
    <path
      id={id}
      d={pathData}
      fill={color}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-all duration-200 ease-in-out ${
        isActive ? "cursor-pointer hover:brightness-110" : "cursor-default"
      } ${zIndexClass}`}
      onClick={isActive ? onClick : undefined}
      onMouseEnter={isActive ? onMouseEnter : undefined}
      onMouseLeave={isActive ? onMouseLeave : undefined}
    >
      <title>{name}</title>
    </path>
  );
});

CountryPath.displayName = "CountryPath";
export default CountryPath;
