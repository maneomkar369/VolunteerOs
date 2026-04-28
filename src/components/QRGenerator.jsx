import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { COLORS } from '../utils/constants';
import { Button } from './Button';
import { FaDownload } from 'react-icons/fa';

const QRGenerator = ({ campaignId, campaignTitle }) => {
  const downloadQR = () => {
    const svg = document.getElementById('campaign-qr');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_${campaignTitle.replace(/\s+/g, '_')}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
  };

  return (
    <div className="flex flex-col items-center p-6 space-y-6">
      <div className="bg-white p-4 rounded-3xl shadow-lg border border-slate-100">
        <QRCodeSVG 
          id="campaign-qr"
          value={JSON.stringify({ campaignId, type: 'volunteer-checkin' })} 
          size={200}
          level="H"
          includeMargin={true}
        />
      </div>
      
      <div className="text-center">
        <h4 className="font-bold text-lg" style={{ color: COLORS.textDark }}>{campaignTitle}</h4>
        <p className="text-sm" style={{ color: COLORS.textLight }}>Volunteers can scan this to check-in</p>
      </div>

      <Button 
        variant="outline" 
        onClick={downloadQR}
        className="flex items-center gap-2"
        style={{ color: COLORS.primary, borderColor: COLORS.primary }}
      >
        <FaDownload /> Download QR Code
      </Button>
    </div>
  );
};

export default QRGenerator;
