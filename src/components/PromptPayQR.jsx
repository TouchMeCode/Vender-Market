import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import generatePayload from 'promptpay-qr';

/**
 * PromptPayQR Component (Elite 2.8)
 * Generates a real PromptPay QR code for the specified amount.
 */
export default function PromptPayQR({ amount, phoneNumber = "0623762088" }) {
  // Ensure amount is a number and fixed to 2 decimal places
  const finalAmount = parseFloat(amount);
  const payload = generatePayload(phoneNumber, { amount: finalAmount });

  return (
    <div className="promptpay-qr-container animate-scale-in" style={{
      background: 'white',
      padding: '24px',
      borderRadius: '20px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
      textAlign: 'center',
      border: '1px solid #e2e8f0',
      maxWidth: '300px',
      margin: '0 auto'
    }}>
      <div style={{ marginBottom: '16px' }}>
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/c/c5/PromptPay-logo.png" 
          alt="PromptPay" 
          style={{ height: '30px', objectFit: 'contain' }} 
        />
      </div>
      
      <div style={{ 
        padding: '12px', 
        background: '#f8fafc', 
        borderRadius: '12px', 
        display: 'inline-block',
        border: '1px solid #cbd5e1'
      }}>
        <QRCodeSVG value={payload} size={200} level="M" />
      </div>

      <div style={{ marginTop: '20px' }}>
        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Settlement Amount</p>
        <h2 style={{ margin: '4px 0', fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
          ฿{finalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </h2>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '12px' }}>
          Scan with any Banking App<br/>
          Recipient: FashionHub Elite
        </p>
      </div>
    </div>
  );
}
