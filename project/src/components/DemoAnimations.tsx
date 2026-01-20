import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const DemoAnimations: React.FC = () => {
  const [showBox, setShowBox] = useState(true);

  return (
    <div className="my-12 p-6 bg-gray-50 rounded-xl shadow-md max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-center">🎬 Animation Demo</h2>
      {/* Entrance Animation */}
      <div className="mb-8 text-center">
        <h3 className="font-semibold mb-2">Entrance Animation</h3>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-block px-6 py-3 bg-white rounded-lg shadow border"
        >
          I fade and slide in!
        </motion.div>
      </div>

      {/* Emphasis Animation */}
      <div className="mb-8 text-center">
        <h3 className="font-semibold mb-2">Emphasis Animation</h3>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95, rotate: -5 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700"
        >
          Hover or tap me!
        </motion.button>
      </div>

      {/* Exit Animation */}
      <div className="mb-8 text-center">
        <h3 className="font-semibold mb-2">Exit Animation</h3>
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={() => setShowBox((v) => !v)}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-semibold"
          >
            {showBox ? 'Hide' : 'Show'} Box
          </button>
          <AnimatePresence>
            {showBox && (
              <motion.div
                key="exit-box"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ duration: 0.5 }}
                className="w-40 h-16 bg-red-100 border border-red-300 rounded flex items-center justify-center shadow"
              >
                I animate out!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Motion Path Animation */}
      <div className="mb-2 text-center">
        <h3 className="font-semibold mb-2">Motion Path Animation</h3>
        <motion.div
          animate={{
            x: [0, 100, 200, 100, 0],
            y: [0, -50, 0, 50, 0],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 bg-green-200 rounded-full flex items-center justify-center mx-auto shadow"
        >
          🚗
        </motion.div>
      </div>
    </div>
  );
}; 