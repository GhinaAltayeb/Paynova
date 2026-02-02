import React, { useEffect, useRef, useState } from "react";

export default function CaptureFace() {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [capturedImage, setCapturedImage] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {

    }, []);

    const startVideo = () => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            })
            .catch(err => console.error("Camera access error:", err));
    }
    
    const captureImage = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const dataURL = canvas.toDataURL("image/png");
        setCapturedImage(dataURL);
        const stream = video.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;


        fetch("/api/face-auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: dataURL })
        })
            .then(res => res.json())
            .then(result => {
                console.log("Server response:", result);
                setMessage(result.message || "Success!");
            })
            .catch(err => {
                console.error("Upload error:", err);
                setMessage("Failed to authenticate.");
            });
    };

    return (
        <div className="text-center mt-10 space-y-4">
            <video ref={videoRef} width="320" height="240" autoPlay muted className="border rounded shadow" />

            <div>
                <button onClick={startVideo}>start video</button>
                <button onClick={captureImage} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Capture & Verify
                </button>
            </div>

            {capturedImage && (
                <div>
                    <p className="mt-4 font-medium">Captured Image:</p>
                    <img src={capturedImage} alt="Captured face" className="mx-auto w-[320px] h-auto rounded border shadow" />
                </div>
            )}

            {message && <p className="text-green-600 mt-4 font-semibold">{message}</p>}

            <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
    );
}
