
import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (message: string) => void;
}

export default function QRScanner({ onScan, onError }: QRScannerProps) {
  const onScanRef = useRef(onScan);
  const onErrorRef = useRef(onError);
  const hasScanned = useRef(false);

  useEffect(() => {
    onScanRef.current = onScan;
    onErrorRef.current = onError;
  }, [onScan, onError]);

  useEffect(() => {
    let isMounted = true;
    hasScanned.current = false;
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
        if (!isMounted || hasScanned.current) return;
        hasScanned.current = true;
        onScanRef.current(decodedText);
        void scanner.clear().catch(() => undefined);
      },
      (errorMessage) => {
        const message = errorMessage.toLowerCase();
        if (message.includes("permission") || message.includes("notallowed") || message.includes("denied")) {
          onErrorRef.current?.("Camera access was denied. Allow camera access in your browser settings and try again.");
        } else if (message.includes("notfound") || message.includes("no camera")) {
          onErrorRef.current?.("No camera was found on this device.");
        }
      }
    );

    return () => {
      isMounted = false;
      void scanner.clear().catch(() => undefined);
    };
  }, []);

  return (
    <div className="w-full overflow-hidden rounded-xl bg-black">
      <div id="qr-reader" className="w-full" />
    </div>
  );
}
