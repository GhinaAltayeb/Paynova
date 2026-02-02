import React, { useEffect } from 'react'
import { MapContainer, Marker, Popup } from 'react-leaflet'
import { TileLayer } from 'react-leaflet'
import { useMap } from 'react-leaflet/hooks'
import L from "leaflet";
import { useMapEvents } from "react-leaflet";


function Map({
    filteredBranches = [],
    userLocation,
    selectable = false,
    selectedLocation = null,
    onSelectLocation = () => { }
}) {
    // branch icon
    const branchIcon = new L.Icon({
        iconUrl: "/images/bank.png",
        iconSize: [40, 40],
        iconAnchor: [17, 35],
        popupAnchor: [0, -30],
    });

    // user location icon
    const userIcon = new L.Icon({
        iconUrl: "/images/userLocation.png",
        iconSize: [35, 35],
        iconAnchor: [15, 30],
        popupAnchor: [0, -25],
    });

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(pos => {
            console.log(pos.coords.latitude, pos.coords.longitude);
        });
    }, []);


    function SelectLocation({ enabled, onSelect }) {
        useMapEvents({
            click(e) {
                if (!enabled) return;
                onSelect(e.latlng);
            },
        });
        return null;
    }

    return (
        <div className="h-[300px] w-full rounded-xl overflow-hidden">
            <MapContainer center={[33.510414, 36.278336]} zoom={6} scrollWheelZoom={true} style={{ height: 'inherit', width: '100%', }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* ENABLE CLICK SELECTION */}
                <SelectLocation
                    enabled={selectable}
                    onSelect={onSelectLocation}
                />

                {/* SELECTED LOCATION (ADMIN PICK) */}
                {selectedLocation && (
                    <Marker
                        position={[selectedLocation.lat, selectedLocation.lng]}
                        icon={userIcon}
                    >
                        <Popup>Selected location</Popup>
                    </Marker>
                )}

                {/* bank branch after search */}
                {filteredBranches.map((branch) => (
                    <Marker
                        key={branch.id}
                        position={[branch.latitude, branch.longitude]}
                        icon={branchIcon}
                    >
                        <Popup>
                            <strong className='text-small'>{branch.name}</strong>
                            <br />
                            <span className='text-small'>{branch.city}, {branch.address}</span>
                            <br />
                            <a href={`tel:${branch.phone}`} className="text-accent-primary! text-xsmall">
                                Call Now
                            </a>
                        </Popup>
                    </Marker>
                ))}

                {/* user location */}
                {userLocation && (
                    <Marker
                        position={[userLocation.lat, userLocation.lng]}
                        icon={userIcon}
                    >
                        <Popup>
                            <p className='text-small!'>You are here</p>
                        </Popup>
                    </Marker>
                )}

            </MapContainer>
        </div>
    )
}

export default Map



