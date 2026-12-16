
import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (message: string) => void;
}

export default function QRScanner({ onScan, onError }: QRScannerProps) {
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onScanRef.current = onScan;
    onErrorRef.current = onError;
  }, [onScan, onError]);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scanner.render(
      (decodedText) => {
        onScanRef.current(decodedText);
        scanner.clear().catch(console.error);
      },
      (errorMessage) => {
        if (errorMessage.toLowerCase().includes("permission")) {
          onErrorRef.current?.("Camera access is required to scan an order QR code.");
        }
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  return (
    <div className="w-full overflow-hidden rounded-xl bg-black">
      <div id="qr-reader" className="w-full" />
    </div>
  );
}
