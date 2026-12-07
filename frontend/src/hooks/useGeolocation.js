import { useCallback, useRef, useState } from "react";

// status: idle | locating | ready | unavailable

export default function useGeolocation() {
  const [status, setStatus] = useState("idle");
  const [coords, setCoords] = useState(null);
  const [message, setMessage] = useState("");

  const requestRef = useRef(null);

  const locate = useCallback(() => {
    // Reuse an existing location request instead of starting another one.
    if (requestRef.current) {
      return requestRef.current;
    }

    if (!navigator.geolocation) {
      setStatus("unavailable");
      setCoords(null);
      setMessage("This browser does not support location.");
      return Promise.resolve(null);
    }

    setStatus("locating");
    setMessage("");

    const request = new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const location = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };

          setCoords(location);
          setStatus("ready");
          setMessage("");

          resolve(location);
        },
        (err) => {
          setCoords(null);
          setStatus("unavailable");

          setMessage(
            err.code === 1
              ? "Location permission was denied."
              : "Your location could not be determined."
          );

          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 0,
        }
      );
    });

    requestRef.current = request;

    request.then(() => {
      if (requestRef.current === request) {
        requestRef.current = null;
      }
    });

    return request;
  }, []);

  return {
    status,
    coords,
    message,
    locate,
  };
}