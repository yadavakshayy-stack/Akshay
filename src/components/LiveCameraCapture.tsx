import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Upload, X, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveCameraCaptureProps {
  currentPhoto?: string;
  onPhotoSelected: (base64Photo: string) => void;
  onRemovePhoto?: () => void;
}

export const LiveCameraCapture: React.FC<LiveCameraCaptureProps> = ({
  currentPhoto,
  onPhotoSelected,
  onRemovePhoto,
}) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera stream safely
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  // Start camera stream
  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    stopCamera();
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported by your browser environment.');
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: mode,
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera error:', err);
      // Try fallback to any available video device
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = fallbackStream;
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          await videoRef.current.play();
        }
        setIsCameraActive(true);
      } catch (fallbackErr: any) {
        setCameraError(err.message || 'Unable to access camera. Please check permissions or upload from gallery.');
        setIsCameraActive(false);
      }
    }
  };

  // Switch between front and rear cameras
  const toggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Capture snapshot to Base64
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 200);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const size = Math.min(video.videoWidth || 640, video.videoHeight || 640);
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Center crop square
      const startX = ((video.videoWidth || 640) - size) / 2;
      const startY = ((video.videoHeight || 640) - size) / 2;

      // Mirror if user-facing
      if (facingMode === 'user') {
        ctx.translate(size, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(video, startX, startY, size, size, 0, 0, size, size);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onPhotoSelected(dataUrl);
      stopCamera();
    }
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        onPhotoSelected(result);
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  };

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full py-2">
      {/* Glowing circular glass frame */}
      <div className="relative mb-3">
        <div className="glowing-avatar-ring relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-[3px] flex items-center justify-center bg-gradient-to-tr from-cyan-400 via-purple-500 to-indigo-500 shadow-[0_0_25px_rgba(6,182,212,0.4)]">
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-900/90 border border-white/30 backdrop-blur-md relative flex items-center justify-center">
            {isCameraActive ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
                />
                {isFlashing && (
                  <div className="absolute inset-0 bg-white z-20 animate-fade-out" />
                )}
              </>
            ) : currentPhoto ? (
              <img
                src={currentPhoto}
                alt="Customer preview"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                <Camera className="w-8 h-8 text-cyan-400/80 mb-1" />
                <span className="text-[11px] font-medium text-slate-300">Customer Photo</span>
              </div>
            )}
          </div>
        </div>

        {/* Status / remove badge */}
        {currentPhoto && !isCameraActive && onRemovePhoto && (
          <button
            type="button"
            onClick={onRemovePhoto}
            className="absolute -top-1 -right-1 p-1.5 rounded-full bg-rose-500/80 hover:bg-rose-600 text-white border border-white/40 shadow-lg backdrop-blur-md transition-transform active:scale-95"
            title="Remove Photo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Camera Live Controls */}
      <AnimatePresence>
        {isCameraActive ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-2 mb-2"
          >
            <button
              type="button"
              onClick={captureSnapshot}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-xs shadow-[0_4px_20px_rgba(6,182,212,0.4)] border border-white/30 transition-transform active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>Capture Photo</span>
            </button>

            <button
              type="button"
              onClick={toggleFacingMode}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 backdrop-blur-md transition-transform active:scale-95"
              title="Flip Camera (Front/Back)"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={stopCamera}
              className="p-2 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 backdrop-blur-md transition-transform active:scale-95"
              title="Cancel Camera"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ) : (
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => startCamera()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-badge text-xs font-medium text-cyan-200 hover:text-white hover:bg-cyan-500/20 hover:border-cyan-400/40 transition-all active:scale-95"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentPhoto ? 'Retake Photo' : 'Live Camera'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-badge text-xs font-medium text-purple-200 hover:text-white hover:bg-purple-500/20 hover:border-purple-400/40 transition-all active:scale-95"
            >
              <Upload className="w-3.5 h-3.5 text-purple-400" />
              <span>Gallery Upload</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        )}
      </AnimatePresence>

      {cameraError && (
        <div className="mt-2 text-center text-xs text-rose-300/90 flex items-center gap-1 bg-rose-950/40 border border-rose-500/30 rounded-xl px-3 py-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
          <span>{cameraError}</span>
        </div>
      )}
    </div>
  );
};
