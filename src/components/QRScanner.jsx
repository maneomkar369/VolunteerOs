import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { COLORS } from '../utils/constants';
import { FaTimes } from 'react-icons/fa';

const QRScanner = ({ onScanSuccess, onScanError, onClose }) => {
  const scannerRef = useRef(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, onScanError);

    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear html5QrcodeScanner. ", error);
      });
    };
  }, [onScanSuccess, onScanError]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative">
        <div className="p-6 border-b flex justify-between items-center" style={{ borderColor: COLORS.slate100 }}>
          <h3 className="text-xl font-bold" style={{ color: COLORS.textDark }}>Scan Campaign QR</h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 transition-colors"
            style={{ color: COLORS.textLight }}
          >
            <FaTimes />
          </button>
        </div>
        
        <div className="p-6">
          <div id="reader" className="overflow-hidden rounded-2xl border-none"></div>
          <div className="mt-6 text-center">
            <p className="text-sm font-medium" style={{ color: COLORS.textLight }}>
              Point your camera at the campaign QR code to automatically check-in and log your hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
