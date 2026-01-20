import React from 'react';
import { motion } from 'framer-motion';

const BOARD_SIZE = 8;
const SQUARE_SIZE = 32; // px

export const CheckerboardAnimation: React.FC = () => {
  return (
    <div className="flex flex-col items-center my-12">
      <h2 className="text-2xl font-bold mb-4">Checkerboard Animation</h2>
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, ${SQUARE_SIZE}px)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, ${SQUARE_SIZE}px)`,
          gap: 0,
        }}
      >
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, idx) => {
          const row = Math.floor(idx / BOARD_SIZE);
          const col = idx % BOARD_SIZE;
          const isDark = (row + col) % 2 === 1;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.05 * (row + col),
                duration: 0.4,
                type: 'spring',
              }}
              style={{
                width: SQUARE_SIZE,
                height: SQUARE_SIZE,
                backgroundColor: isDark ? '#22223b' : '#f2e9e4',
                border: '1px solid #ccc',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}; 