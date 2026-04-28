import { describe, it, expect, vi } from 'vitest';
import { generateCertificatePDF } from './certificateService';

// Mock jsPDF
vi.mock('jspdf', () => {
  return {
    jsPDF: vi.fn().mockImplementation(() => ({
      setDrawColor: vi.fn(),
      setLineWidth: vi.fn(),
      rect: vi.fn(),
      setFontSize: vi.fn(),
      setTextColor: vi.fn(),
      text: vi.fn(),
      setFont: vi.fn(),
      line: vi.fn(),
      output: vi.fn().mockReturnValue('datauristring')
    }))
  };
});

describe('certificateService', () => {
  it('should generate a PDF with correct data', () => {
    const data = {
      volunteerName: 'John Doe',
      campaignTitle: 'Rural Health',
      hours: 10,
      date: '2024-01-01',
      orgName: 'NGO',
      signatureName: 'Signer'
    };

    const doc = generateCertificatePDF(data);
    expect(doc).toBeDefined();
    expect(doc.output).toHaveBeenCalledWith('datauristring');
  });
});
