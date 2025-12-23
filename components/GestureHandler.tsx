import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface GestureHandlerProps {
  onExplodeChange: (isExploded: boolean) => void;
}

export const GestureHandler: React.FC<GestureHandlerProps> = ({ onExplodeChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const lastGestureRef = useRef<'OPEN_PALM' | 'CLOSED_FIST' | 'NONE'>('NONE');
  
  // Stabilization: Only change state if gesture persists for a few frames
  const gestureHistoryRef = useRef<string[]>([]);

  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId: number;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setLoading(false);
        startCamera();
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    const startCamera = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: "user",
              width: 320,
              height: 240
            }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener("loadeddata", predictWebcam);
            setCameraActive(true);
          }
        } catch (error) {
          console.error("Error starting camera:", error);
        }
      }
    };

    const predictWebcam = async () => {
      if (!handLandmarker || !videoRef.current) return;
      
      // Process frame
      if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
        const results = handLandmarker.detectForVideo(videoRef.current, performance.now());
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          detectGesture(landmarks);
        }
      }
      
      animationFrameId = requestAnimationFrame(predictWebcam);
    };

    const detectGesture = (landmarks: any[]) => {
      // 0: Wrist
      // 5, 9, 13, 17: MCP joints (base of fingers)
      // 8, 12, 16, 20: Finger tips
      
      // Calculate scale of hand (Wrist to Middle Finger Base)
      const wrist = landmarks[0];
      const middleBase = landmarks[9];
      const handScale = Math.sqrt(
        Math.pow(wrist.x - middleBase.x, 2) + 
        Math.pow(wrist.y - middleBase.y, 2) + 
        Math.pow(wrist.z - middleBase.z, 2)
      );

      // Calculate average distance of fingertips from wrist
      const tips = [8, 12, 16, 20]; // Index, Middle, Ring, Pinky
      let totalTipDist = 0;
      
      tips.forEach(idx => {
        const tip = landmarks[idx];
        const dist = Math.sqrt(
          Math.pow(wrist.x - tip.x, 2) + 
          Math.pow(wrist.y - tip.y, 2) + 
          Math.pow(wrist.z - tip.z, 2)
        );
        totalTipDist += dist;
      });

      const avgTipDist = totalTipDist / 4;
      const ratio = avgTipDist / handScale;

      let currentGesture = 'NONE';
      // Heuristic thresholds
      if (ratio > 1.4) {
        currentGesture = 'OPEN_PALM';
      } else if (ratio < 0.9) {
        currentGesture = 'CLOSED_FIST';
      }

      // Smooth result
      const history = gestureHistoryRef.current;
      history.push(currentGesture);
      if (history.length > 10) history.shift();

      // Check if consistent
      const openCount = history.filter(g => g === 'OPEN_PALM').length;
      const fistCount = history.filter(g => g === 'CLOSED_FIST').length;

      if (openCount > 6 && lastGestureRef.current !== 'OPEN_PALM') {
        lastGestureRef.current = 'OPEN_PALM';
        onExplodeChange(true);
      } else if (fistCount > 6 && lastGestureRef.current !== 'CLOSED_FIST') {
        lastGestureRef.current = 'CLOSED_FIST';
        onExplodeChange(false);
      }
    };

    setupMediaPipe();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(animationFrameId);
      if (handLandmarker) handLandmarker.close();
    };
  }, [onExplodeChange]);

  return (
    <div className="fixed bottom-4 right-4 z-50 opacity-50 hover:opacity-100 transition-opacity pointer-events-none">
       {/* Hidden video element for processing */}
       <video 
         ref={videoRef} 
         autoPlay 
         playsInline 
         muted 
         className="w-32 h-24 rounded-lg border border-white/20 bg-black/50 object-cover -scale-x-100" // Mirror effect for user feedback
       />
       {loading && <div className="absolute inset-0 flex items-center justify-center text-xs text-white">Init Camera...</div>}
       <div className="text-[10px] text-center text-white/70 mt-1 bg-black/40 rounded px-1">
         Open Palm: Explode<br/>Fist: Reassemble
       </div>
    </div>
  );
};