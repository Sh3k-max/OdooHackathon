import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate, MotionValue } from 'motion/react';

export interface OrbitImagesProps {
  images: (string | React.ReactNode)[];
  shape?: 'circle' | 'ellipse';
  radiusX?: number;
  radiusY?: number;
  rotation?: number;
  duration?: number;
  itemSize?: number;
  responsive?: boolean;
  radius?: number;
  direction?: 'normal' | 'reverse';
  fill?: boolean;
  showPath?: boolean;
  paused?: boolean;
  children?: React.ReactNode;
}

interface OrbitItemProps {
  angle: MotionValue<number>;
  startAngle: number;
  rX: number;
  rY: number;
  itemSize: number;
  rotation: number;
  fill: boolean;
  img: string | React.ReactNode;
  i: number;
}

const OrbitItem: React.FC<OrbitItemProps> = ({
  angle,
  startAngle,
  rX,
  rY,
  itemSize,
  rotation,
  fill,
  img,
  i,
}) => {
  const x = useTransform(angle, (val: number) => {
    const currentAngleRad = ((val + startAngle) * Math.PI) / 180;
    return Math.cos(currentAngleRad) * rX;
  });

  const y = useTransform(angle, (val: number) => {
    const currentAngleRad = ((val + startAngle) * Math.PI) / 180;
    return Math.sin(currentAngleRad) * rY;
  });

  return (
    <motion.div
      className="absolute pointer-events-auto cursor-pointer"
      style={{
        x,
        y,
        width: `${itemSize}px`,
        height: `${itemSize}px`,
        left: '50%',
        top: '50%',
        marginLeft: `-${itemSize / 2}px`,
        marginTop: `-${itemSize / 2}px`,
        // Counter rotate to keep items perfectly upright
        rotate: -rotation,
      }}
      whileHover={{ scale: 1.15 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {typeof img === 'string' ? (
        <div
          className={`w-full h-full rounded-full border border-gray-200 dark:border-gray-800 shadow-md bg-white p-2 overflow-hidden flex items-center justify-center ${
            fill ? 'p-0' : ''
          }`}
        >
          <img
            src={img}
            alt={`Partner ${i + 1}`}
            className={`w-full h-full object-contain ${
              fill ? 'object-cover rounded-full' : ''
            }`}
          />
        </div>
      ) : (
        <div className="w-full h-full rounded-full border border-gray-200 dark:border-gray-800 shadow-md bg-white p-2 overflow-hidden flex items-center justify-center">
          {img}
        </div>
      )}
    </motion.div>
  );
};

export const OrbitImages: React.FC<OrbitImagesProps> = ({
  images = [],
  shape = 'ellipse',
  radiusX = 300,
  radiusY = 100,
  rotation = 0,
  duration = 20,
  itemSize = 80,
  responsive = true,
  radius = 150,
  direction = 'normal',
  fill = false,
  showPath = true,
  paused = false,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isReady, setIsReady] = useState(false);

  // Measure and handle responsiveness
  useEffect(() => {
    if (!responsive || !containerRef.current) {
      setIsReady(true);
      return;
    }

    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.getBoundingClientRect().width;
      const targetRadiusX = shape === 'ellipse' ? radiusX : radius;
      // The total width of the orbit layout is 2 * radiusX + itemSize + extra padding
      const targetWidth = targetRadiusX * 2 + itemSize + 40;

      if (width < targetWidth) {
        setScale(width / targetWidth);
      } else {
        setScale(1);
      }
      setIsReady(true);
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [responsive, radiusX, radius, itemSize, shape]);

  // Orbit parameters scaled down if responsive
  const rX = (shape === 'ellipse' ? radiusX : radius) * scale;
  const rY = (shape === 'ellipse' ? radiusY : radius) * scale;

  // Single motion value for the angle of rotation
  const angle = useMotionValue(0);

  useEffect(() => {
    if (paused) return;
    
    const controls = animate(angle, direction === 'reverse' ? -360 : 360, {
      ease: 'linear',
      duration: duration,
      repeat: Infinity,
    });

    return () => controls.stop();
  }, [angle, duration, direction, paused]);

  const N = images.length;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center w-full mx-auto overflow-visible select-none"
      style={{
        height: `${(shape === 'ellipse' ? radiusY : radius) * 2 + itemSize + 40}px`,
        opacity: isReady ? 1 : 0,
        transition: 'opacity 0.2s ease-in-out',
      }}
    >
      {/* Central Component (Children) */}
      {children && (
        <div className="absolute z-10 pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2">
          {children}
        </div>
      )}

      {/* Orbit Elliptical Container */}
      <div
        className="absolute w-full h-full pointer-events-none"
        style={{
          transform: `rotate(${rotation}deg)`,
          transformOrigin: 'center',
        }}
      >
        {/* SVG Path Tracker */}
        {showPath && N > 0 && (
          <svg
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible w-full h-full pointer-events-none"
            style={{
              width: `${rX * 2}px`,
              height: `${rY * 2}px`,
            }}
          >
            {shape === 'ellipse' ? (
              <ellipse
                cx="50%"
                cy="50%"
                rx={rX}
                ry={rY}
                fill="none"
                stroke="currentColor"
                className="text-gray-200 dark:text-gray-800"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            ) : (
              <circle
                cx="50%"
                cy="50%"
                r={rX}
                fill="none"
                stroke="currentColor"
                className="text-gray-200 dark:text-gray-800"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            )}
          </svg>
        )}

        {/* Orbiting Images */}
        {images.map((img, i) => {
          const startAngle = (360 / N) * i;
          return (
            <OrbitItem
              key={i}
              angle={angle}
              startAngle={startAngle}
              rX={rX}
              rY={rY}
              itemSize={itemSize}
              rotation={rotation}
              fill={fill}
              img={img}
              i={i}
            />
          );
        })}
      </div>
    </div>
  );
};

export default OrbitImages;
